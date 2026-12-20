import { resolveOperationPips } from "./resolveOperationPips";
import { parseEliteSignalTier } from "./signalTier";
import type { EliteOperationRow } from "./types";
import type { HubMonthlyReport, HubOperation } from "./mapToHub";
import type { PeriodPerformance, PeriodTrendPoint } from "./traderPerformance";

export const ELITE_PUBLIC_CACHE_TAG = "elite-public-history";
export const ELITE_SOURCE_REFRESH_SECONDS = 60;
export const ELITE_LIVE_MAX_AGE_MS = ELITE_SOURCE_REFRESH_SECONDS * 1000;
export const ELITE_SNAPSHOT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export type EliteHistoryData = {
  archivedAt?: string;
  monthly: HubMonthlyReport[];
  completedOperations: HubOperation[];
  stats?: { totalSignals: number; totalPips: number; winRate: string; closedCount: number };
};

export type EliteSourceStatus =
  | { state: "current" | "snapshot"; confirmedAt: string }
  | { state: "archive" | "unavailable"; confirmedAt: null };

export type ElitePublicData = EliteHistoryData & {
  source: EliteSourceStatus;
  latestOfficialSignalNumber?: number;
  historyYearSeries?: { year: number; value: number; signals: number; yearPips: number }[];
  assetCounts?: Record<string, number>;
  activeOperations?: HubOperation[];
  traderPerformance?: PeriodPerformance[];
  trend?: Record<"week" | "month", PeriodTrendPoint[]>;
};

export type ConfirmedEliteSnapshot = EliteHistoryData &
  Required<Pick<ElitePublicData, "activeOperations" | "traderPerformance" | "trend">> & {
    confirmedAt: string;
    latestOfficialSignalNumber?: number;
  };

export function eliteSourceAt(confirmedAt: string | null, now: number): EliteSourceStatus {
  const timestamp = confirmedAt ? Date.parse(confirmedAt) : Number.NaN;
  const age = now - timestamp;
  if (!confirmedAt || !Number.isFinite(age) || age < 0 || age >= ELITE_SNAPSHOT_MAX_AGE_MS) {
    return { state: "archive", confirmedAt: null };
  }
  return { state: age < ELITE_LIVE_MAX_AGE_MS ? "current" : "snapshot", confirmedAt };
}

export function protectElitePublicOperation(operation: HubOperation): HubOperation {
  if (operation.signalTier !== "elite") return operation;
  return { ...operation, takePrice: null, stopPrice: null, takePips: 0, stopPips: 0 };
}

/** Persist only the public operation fields, not reserved levels or DB identifiers. */
export function prepareEliteArchiveRow(row: EliteOperationRow, index: number): EliteOperationRow {
  const signal_tier = parseEliteSignalTier(row.signal_tier);
  const resolved = resolveOperationPips(row);
  return {
    id: String(index), asset: row.asset, direction: row.direction, status: row.status,
    signal_tier, result_pips: resolved.pips, result_label: resolved.label,
    report_month: row.report_month, traded_on: row.traded_on, updated_label: row.updated_label,
    sort_order: index, show_public: true, signal_number: row.signal_number, entry_price: row.entry_price,
    take_price: signal_tier === "free" ? row.take_price : null,
    stop_price: signal_tier === "free" ? row.stop_price : null,
    close_outcome: row.status === "closed" ? "manual" : null,
    updated_at: row.updated_at ?? null,
  };
}

export function publishEliteSnapshot(
  snapshot: ConfirmedEliteSnapshot | undefined,
  archive: EliteHistoryData,
  now: number,
): ElitePublicData {
  const source = eliteSourceAt(snapshot?.confirmedAt ?? null, now);
  if (!snapshot || source.state === "archive") {
    return {
      ...archive,
      completedOperations: archive.completedOperations.map(protectElitePublicOperation),
      source: archive.monthly.length || archive.completedOperations.length ? { state: "archive", confirmedAt: null } : { state: "unavailable", confirmedAt: null },
    };
  }
  const { monthly, completedOperations, stats, activeOperations, traderPerformance, trend, latestOfficialSignalNumber } = snapshot;
  const history = { monthly, completedOperations: completedOperations.map(protectElitePublicOperation), stats, source, latestOfficialSignalNumber };
  if (source.state === "snapshot") return history;
  return { ...history, activeOperations: activeOperations.map(protectElitePublicOperation), traderPerformance, trend };
}

/** History API never returns active positions or rolling performance. */
export function eliteHistoryPayload(data: ElitePublicData): ElitePublicData {
  const { monthly, completedOperations, stats, source, archivedAt } = data;
  return { monthly, completedOperations, stats, source, archivedAt };
}
