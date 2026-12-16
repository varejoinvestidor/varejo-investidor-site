// Server data loader. Do not import this module into client components.
import { unstable_cache } from "next/cache";
import {
  globalPanelIndicators,
  globalPanelContextIndicators,
  type GlobalPanelContextMetric,
  type GlobalPanelCountry,
  type GlobalPanelMetric,
  type GlobalPanelSnapshot,
} from "./globalCountryPanelTypes";

const WB_API = "https://api.worldbank.org/v2";
const ECB_DAILY_XML = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
const UPDATE_SECONDS = 86_400;
const MAX_AGE_SECONDS = 7 * UPDATE_SECONDS;
const INDICATOR_GROUPS = [
  [globalPanelIndicators.gdp, globalPanelIndicators.gdpLocal, globalPanelIndicators.gdpGrowth],
  [globalPanelIndicators.population, globalPanelIndicators.inflation, globalPanelIndicators.unemployment],
  [globalPanelIndicators.taxShare, globalPanelIndicators.interestLocal, globalPanelIndicators.centralDebt],
] as const;

const metricById = new Map<string, GlobalPanelMetric>(
  Object.entries(globalPanelIndicators).map(([metric, id]) => [id, metric as GlobalPanelMetric]),
);

// Unicode CLDR territory/currency data (release 48), single active legal tender as of 2026-12-08.
// https://github.com/unicode-org/cldr/blob/release-48/common/supplemental/supplementalData.xml
// Territories with multiple active tender currencies are intentionally omitted.
const territoryCurrency = new Map<string, string>([
  "AC:SHP AD:EUR AE:AED AF:AFN AG:XCD AI:XCD AL:ALL AM:AMD AO:AOA AR:ARS",
  "AS:USD AT:EUR AU:AUD AW:AWG AX:EUR AZ:AZN BA:BAM BB:BBD BD:BDT BE:EUR",
  "BF:XOF BG:EUR BH:BHD BI:BIF BJ:XOF BL:EUR BM:BMD BN:BND BO:BOB BQ:USD",
  "BR:BRL BS:BSD BV:NOK BW:BWP BY:BYN BZ:BZD CA:CAD CC:AUD CD:CDF CF:XAF",
  "CG:XAF CH:CHF CI:XOF CK:NZD CL:CLP CM:XAF CN:CNY CO:COP CR:CRC CU:CUP",
  "CV:CVE CW:XCG CX:AUD CY:EUR CZ:CZK DE:EUR DG:USD DJ:DJF DK:DKK DM:XCD",
  "DO:DOP DZ:DZD EA:EUR EC:USD EE:EUR EG:EGP EH:MAD ER:ERN ES:EUR ET:ETB",
  "EU:EUR FI:EUR FJ:FJD FK:FKP FM:USD FO:DKK FR:EUR GA:XAF GB:GBP GD:XCD",
  "GE:GEL GF:EUR GG:GBP GH:GHS GI:GIP GL:DKK GM:GMD GN:GNF GP:EUR GQ:XAF",
  "GR:EUR GS:GBP GT:GTQ GU:USD GW:XOF GY:GYD HK:HKD HM:AUD HN:HNL HR:EUR",
  "HU:HUF IC:EUR ID:IDR IE:EUR IL:ILS IM:GBP IN:INR IO:USD IQ:IQD IR:IRR",
  "IS:ISK IT:EUR JE:GBP JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KI:AUD",
  "KM:KMF KN:XCD KP:KPW KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP LC:XCD",
  "LI:CHF LK:LKR LR:LRD LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MC:EUR MD:MDL",
  "ME:EUR MF:EUR MG:MGA MH:USD MK:MKD ML:XOF MM:MMK MN:MNT MO:MOP MP:USD",
  "MQ:EUR MR:MRU MS:XCD MT:EUR MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN",
  "NC:XPF NE:XOF NF:AUD NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NR:AUD NU:NZD",
  "NZ:NZD OM:OMR PE:PEN PF:XPF PG:PGK PH:PHP PK:PKR PL:PLN PM:EUR PN:NZD",
  "PR:USD PT:EUR PW:USD PY:PYG QA:QAR RE:EUR RO:RON RS:RSD RU:RUB RW:RWF",
  "SA:SAR SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SH:SHP SI:EUR SJ:NOK SK:EUR",
  "SL:SLE SM:EUR SN:XOF SO:SOS SR:SRD SS:SSP ST:STN SV:USD SX:XCG SY:SYP",
  "SZ:SZL TA:GBP TC:USD TD:XAF TF:EUR TG:XOF TH:THB TJ:TJS TK:NZD TL:USD",
  "TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TV:AUD TW:TWD TZ:TZS UA:UAH UG:UGX",
  "UM:USD US:USD UY:UYU UZ:UZS VA:EUR VC:XCD VE:VES VG:USD VI:USD VN:VND",
  "VU:VUV WF:XPF WS:WST XK:EUR YE:YER YT:EUR ZA:ZAR ZM:ZMW",
].join(" ").split(" ").map((pair) => pair.split(":") as [string, string]));
const intlCurrencies = new Set(Intl.supportedValuesOf("currency"));
type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord {
  return value && typeof value === "object" ? value as UnknownRecord : {};
}

export function parseWorldBankPage(payload: unknown) {
  if (!Array.isArray(payload) || payload.length !== 2 || !Array.isArray(payload[1])) {
    throw new Error("Invalid World Bank data envelope");
  }
  const meta = record(payload[0]);
  const total = Number(meta.total);
  const pages = Number(meta.pages);
  const page = Number(meta.page);
  if (![total, pages, page].every(Number.isSafeInteger) || total < 1 || pages < 1 || page < 1 || page > pages || pages > 4) {
    throw new Error("Invalid World Bank pagination");
  }
  return { total, pages, page, rows: payload[1] as unknown[] };
}

async function readWorldBank(path: string, query: string, signal: AbortSignal): Promise<unknown[]> {
  async function fetchPage(page: number) {
    const response = await fetch(`${WB_API}${path}?${query}${page > 1 ? `&page=${page}` : ""}`, {
      cache: "no-store", signal, headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("World Bank request failed");
    const result = parseWorldBankPage(await response.json());
    if (result.page !== page) throw new Error("Unexpected World Bank page");
    return result;
  }
  const first = await fetchPage(1);
  const remaining = await Promise.all(Array.from({ length: first.pages - 1 }, (_, i) => fetchPage(i + 2)));
  if (remaining.some((part) => part.pages !== first.pages || part.total !== first.total)) {
    throw new Error("World Bank pagination changed during refresh");
  }
  const rows = [first, ...remaining].flatMap((part) => part.rows);
  if (rows.length !== first.total) throw new Error("World Bank response incomplete");
  return rows;
}

export function worldBankCountries(rows: readonly unknown[]): Map<string, GlobalPanelCountry> {
  const result = new Map<string, GlobalPanelCountry>();
  for (const raw of rows) {
    const row = record(raw);
    const region = record(row.region);
    if (region.id === "NA" || region.value === "Aggregates") continue;
    if (typeof row.id !== "string" || !/^[A-Z]{3}$/.test(row.id)
      || typeof row.iso2Code !== "string" || !/^[A-Z]{2}$/.test(row.iso2Code)
      || typeof row.name !== "string" || !row.name.trim()
      || typeof region.value !== "string" || !region.value.trim() || result.has(row.id)) {
      throw new Error("Invalid World Bank country record");
    }
    const currency = territoryCurrency.get(row.iso2Code);
    result.set(row.id, {
      code: row.id,
      iso2: row.iso2Code,
      name: row.name.trim(),
      region: region.value.trim(),
      capital: typeof row.capitalCity === "string" ? row.capitalCity.trim() || null : null,
      currency: currency && intlCurrencies.has(currency) ? currency : null,
      metrics: {},
    });
  }
  return result;
}

export function mergeWorldBankIndicators(
  countries: Map<string, GlobalPanelCountry>,
  rows: readonly unknown[],
  expectedIndicators: readonly string[],
  maximumYear: number,
  requireCoverage = true,
): number {
  const expected = new Set(expectedIndicators);
  const covered = new Set<string>();
  for (const raw of rows) {
    const id = record(record(raw).indicator).id;
    if (typeof id !== "string" || !expected.has(id)) throw new Error("Unexpected World Bank indicator");
  }
  for (const raw of rows) {
    const row = record(raw);
    const id = record(row.indicator).id;
    if (typeof id !== "string" || !expected.has(id)) throw new Error("Unexpected World Bank indicator");
    const metric = metricById.get(id);
    if (!metric) throw new Error("Unknown World Bank indicator");
    const country = typeof row.countryiso3code === "string" ? countries.get(row.countryiso3code) : undefined;
    if (!country || row.value === null) continue;
    if (typeof row.value !== "number" || !Number.isFinite(row.value)) continue;
    const year = typeof row.date === "string" && /^\d{4}$/.test(row.date) ? Number(row.date) : 0;
    if (year < 1900 || year > maximumYear) continue;
    covered.add(id);
    if (year > (country.metrics[metric]?.year ?? 0)) country.metrics[metric] = { year, value: row.value };
  }
  if (requireCoverage && covered.size !== expected.size) throw new Error("World Bank indicator group incomplete");
  return covered.size;
}

export function parseEcbReferenceRates(xml: string, now: Date) {
  const date = xml.match(/<Cube\s+time=["'](\d{4}-\d{2}-\d{2})["']\s*>/)?.[1];
  if (!date) return null;
  const age = now.getTime() - Date.parse(date);
  if (!Number.isFinite(age) || age < 0 || age >= MAX_AGE_SECONDS * 1000) return null;
  const rates = new Map<string, number>();
  for (const entry of xml.matchAll(/<Cube\s+currency=["']([A-Z]{3})["']\s+rate=["']([0-9]+(?:\.[0-9]+)?)["']\s*\/>/g)) {
    const value = Number(entry[2]);
    if (value > 0 && Number.isFinite(value)) rates.set(entry[1], value);
  }
  if (!rates.size) return null;
  rates.set("EUR", 1);
  return { date, rates };
}

async function readEcbRates(now: Date) {
  try {
    const response = await fetch(ECB_DAILY_XML, { cache: "no-store", signal: AbortSignal.timeout(4_000) });
    return response.ok ? parseEcbReferenceRates(await response.text(), now) : null;
  } catch {
    return null;
  }
}

type GlobalPanelData = Pick<GlobalPanelSnapshot, "countries"> & { checkedAt: string; partial?: boolean };

const contextCodes = new Map<string, GlobalPanelContextMetric>(
  Object.entries(globalPanelContextIndicators).map(([key, id]) => [id, key as GlobalPanelContextMetric]),
);

export function mergeWorldBankContext(countries: Map<string, GlobalPanelCountry>, rows: readonly unknown[], yearNow: number) {
  for (const raw of rows) {
    const row = record(raw);
    const key = contextCodes.get(String(record(row.indicator).id));
    const country = countries.get(String(row.countryiso3code));
    const value = row.value;
    const year = Number(row.date);
    if (!key || !country || typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(year) || year < 1960 || year > yearNow) continue;
    country.context ??= {};
    if (!country.context[key] || country.context[key]!.year < year) country.context[key] = { value, year };
  }
}

async function fetchVerifiedPanel(allowPartial = false): Promise<GlobalPanelData> {
  const now = new Date();
  const year = now.getUTCFullYear();
  const signal = AbortSignal.timeout(allowPartial ? 12_000 : 15_000);
  const indicatorGroups: readonly (readonly string[])[] = allowPartial
    ? [globalPanelIndicators.gdp, globalPanelIndicators.population, globalPanelIndicators.inflation, globalPanelIndicators.unemployment].map(id => [id])
    : INDICATOR_GROUPS;
  const contextIds = Object.values(globalPanelContextIndicators);
  const contextRead = Promise.allSettled((allowPartial ? [] : [contextIds.slice(0, 4), contextIds.slice(4)]).map(group => readWorldBank(
    `/country/all/indicator/${group.join(";")}`, "source=2&format=json&mrnev=1&per_page=10000", AbortSignal.timeout(8_000),
  )));
  const [countryRows, groupedRows, fx, context] = await Promise.all([
    readWorldBank("/country", "format=json&per_page=400", signal),
    Promise.allSettled(indicatorGroups.map((ids) => readWorldBank(
      `/country/all/indicator/${ids.join(";")}`, `source=2&format=json&mrnev=1&per_page=${allowPartial ? 400 : 10000}`, signal,
    ))),
    readEcbRates(now),
    contextRead,
  ]);
  const countries = worldBankCountries(countryRows);
  if (countries.size < 180) throw new Error("World Bank country catalog incomplete");
  let verifiedSeries = 0;
  for (const [i, group] of groupedRows.entries()) {
    if (group.status === "rejected") {
      if (!allowPartial) throw group.reason;
      continue;
    }
    try {
      verifiedSeries += mergeWorldBankIndicators(countries, group.value, indicatorGroups[i], year, !allowPartial);
    } catch (error) {
      if (!allowPartial) throw error;
    }
  }
  if (!verifiedSeries) throw new Error("No verified World Bank economic indicators");
  const partial = verifiedSeries < Object.keys(globalPanelIndicators).length;
  for (const group of context) if (group.status === "fulfilled") mergeWorldBankContext(countries, group.value, year);
  if (fx) {
    for (const country of countries.values()) {
      const rate = country.currency ? fx.rates.get(country.currency) : undefined;
      if (rate !== undefined) country.exchangeRate = { unitsPerEuro: rate, referenceDate: fx.date };
    }
  }
  return {
    checkedAt: new Date().toISOString(),
    ...(partial ? { partial: true } : {}),
    countries: [...countries.values()].sort((a, b) => a.name.localeCompare(b.name, "en")),
  };
}

const readCachedPanel = unstable_cache(fetchVerifiedPanel, ["global-country-panel-wdi-v3"], { revalidate: UPDATE_SECONDS });
const readPartialPanel = unstable_cache(() => fetchVerifiedPanel(true), ["global-country-panel-partial-v1"], { revalidate: 3600 });

export function classifyGlobalPanel(data: GlobalPanelData | undefined, nowMs: number): GlobalPanelSnapshot {
  const age = data ? nowMs - Date.parse(data.checkedAt) : Number.NaN;
  if (!data || !Number.isFinite(age) || age < 0 || age >= MAX_AGE_SECONDS * 1000 || !data.countries.length) {
    return { status: "unavailable", checkedAt: null, countries: [] };
  }
  return { ...data, status: age >= UPDATE_SECONDS * 1000 ? "delayed" : "current" };
}

export async function loadGlobalCountryPanel(): Promise<GlobalPanelSnapshot> {
  let data: GlobalPanelData | undefined;
  try {
    data = await readCachedPanel();
  } catch (error) {
    console.warn("[global-panel] full verification failed:", error instanceof Error ? error.message : "unknown upstream error");
  }
  const exact = classifyGlobalPanel(data, Date.now());
  if (exact.status !== "unavailable") return exact;
  try {
    return classifyGlobalPanel(await readPartialPanel(), Date.now());
  } catch (error) {
    console.warn("[global-panel] partial verification failed:", error instanceof Error ? error.message : "unknown upstream error");
    return exact;
  }
}
