// Server-only World Development Indicators history.
import { unstable_cache } from "next/cache";
import { loadGlobalCountryPanel, parseWorldBankPage } from "./loadGlobalCountryPanel";
import {
  globalPanelIndicators,
  type GlobalPanelMetric,
  type GlobalPanelObservation,
} from "./globalCountryPanelTypes";

const FIRST_YEAR = 2000;
const CACHE_SECONDS = 86_400;
const MAX_AGE_MS = 7 * CACHE_SECONDS * 1_000;
const WORLD_BANK_HISTORY = "https://api.worldbank.org/v2/country";
const METRICS = [
  "gdp", "gdpLocal", "gdpGrowth", "population", "inflation", "unemployment",
  "taxShare", "interestLocal", "centralDebt",
] as const satisfies readonly GlobalPanelMetric[];
const METRIC_BY_ID = new Map<string, GlobalPanelMetric>(METRICS.map((key) => [globalPanelIndicators[key], key]));

export type GlobalPanelHistory = {
  country: string;
  checkedAt: string;
  series: Partial<Record<GlobalPanelMetric, GlobalPanelObservation[]>>;
};

type HistoryResult =
  | { status: "ok"; history: GlobalPanelHistory }
  | { status: "invalid-country" | "missing-country" | "unavailable" };

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Malformed World Bank history record");
  }
  return value as Record<string, unknown>;
}

export function normalizeWorldBankHistory(
  payload: unknown,
  country: string,
  maximumYear: number,
): GlobalPanelHistory["series"] {
  const envelope = parseWorldBankPage(payload);
  if (envelope.page !== 1 || envelope.pages !== 1 || envelope.rows.length !== envelope.total
    || envelope.rows.length > METRICS.length * (maximumYear - FIRST_YEAR + 1)) {
    throw new Error("Unexpected World Bank history pagination");
  }
  const series: GlobalPanelHistory["series"] = {};
  const seen = new Set<string>();
  const returnedMetrics = new Set<GlobalPanelMetric>();
  for (const raw of envelope.rows) {
    const row = record(raw);
    const id = record(row.indicator).id;
    const metric = typeof id === "string" ? METRIC_BY_ID.get(id) : undefined;
    const year = typeof row.date === "string" && /^\d{4}$/.test(row.date) ? Number(row.date) : 0;
    if (row.countryiso3code !== country || !metric || year < FIRST_YEAR || year > maximumYear) {
      throw new Error("Unexpected World Bank history country, indicator, or year");
    }
    const key = `${metric}:${year}`;
    if (seen.has(key)) throw new Error("Duplicate World Bank annual observation");
    seen.add(key);
    returnedMetrics.add(metric);
    if (row.value === null) continue;
    if (typeof row.value !== "number" || !Number.isFinite(row.value)) {
      throw new Error("Invalid World Bank observation value");
    }
    // Status F denotes a forecast, which is not an observation in the historical series.
    if (row.obs_status === "F") continue;
    (series[metric] ??= []).push({ year, value: row.value });
  }
  if (returnedMetrics.size !== METRICS.length || !Object.keys(series).length) {
    throw new Error("Missing World Bank historical observations");
  }
  for (const points of Object.values(series)) points.sort((a, b) => a.year - b.year);
  return series;
}

async function fetchHistory(country: string): Promise<GlobalPanelHistory> {
  const year = new Date().getUTCFullYear();
  const indicators = METRICS.map((key) => globalPanelIndicators[key]).join(";");
  const url = `${WORLD_BANK_HISTORY}/${country}/indicator/${indicators}?source=2&format=json&date=${FIRST_YEAR}:${year}&per_page=350`;
  const response = await fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`World Bank history status ${response.status}`);
  const series = normalizeWorldBankHistory(await response.json(), country, year);
  return { country, checkedAt: new Date().toISOString(), series };
}

const readCachedHistory = unstable_cache(fetchHistory, ["global-panel-history-wdi-v1"], { revalidate: CACHE_SECONDS });

export async function loadGlobalPanelHistory(country: string): Promise<HistoryResult> {
  if (!/^[A-Z]{3}$/.test(country)) return { status: "invalid-country" };
  const catalog = await loadGlobalCountryPanel();
  if (catalog.status === "unavailable") return { status: "unavailable" };
  // This catalog contains only individual markets, not WLD, income groups, or other aggregates.
  if (!catalog.countries.some((entry) => entry.code === country)) return { status: "missing-country" };
  try {
    const history = await readCachedHistory(country);
    const age = Date.now() - Date.parse(history.checkedAt);
    if (!Number.isFinite(age) || age < 0 || age >= MAX_AGE_MS) return { status: "unavailable" };
    return { status: "ok", history };
  } catch {
    // An upstream failure must not replace a previously valid cached history.
    return { status: "unavailable" };
  }
}
