/** Staged v2 only: ViSiteAnalytics and the public event route deliberately do not import this module. */
export const VISIT_IDLE_MS = 30 * 60_000;
export const VISIT_STORAGE_KEY = "vi_visit_v2_tab";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type VisitStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;
type Privacy = { analyticsOptIn: boolean; globalPrivacyControl?: boolean; doNotTrack?: string | null };

export function nextVisit(input: {
  privacy: Privacy;
  storage: VisitStore | null;
  now: number;
  newUUID: () => string;
}): { id: string; started: boolean } | null {
  const { privacy, storage, now, newUUID } = input;
  if (!storage) return null;
  try {
    if (privacy.analyticsOptIn !== true || privacy.globalPrivacyControl === true ||
        /^(1|yes)$/i.test(privacy.doNotTrack?.trim() ?? "")) {
      storage.removeItem(VISIT_STORAGE_KEY);
      return null;
    }
    if (!Number.isSafeInteger(now) || now < 0) return null;
    const raw = storage.getItem(VISIT_STORAGE_KEY);
    let previous: { id: string; activeAt: number } | null = null;
    if (raw && raw.length < 180) {
      try {
        const v = JSON.parse(raw);
        if (typeof v?.id === "string" && UUID_V4.test(v.id) && Number.isSafeInteger(v.activeAt)) {
          previous = v;
        }
      } catch { /* Start clean if this tab's value is corrupt. */ }
    }
    const reuse = previous !== null && previous.activeAt >= 0 &&
      previous.activeAt <= now && now - previous.activeAt < VISIT_IDLE_MS;
    const id = (reuse && previous ? previous.id : newUUID()).toLowerCase();
    if (!UUID_V4.test(id)) return null; // Never fall back to a weak or legacy identifier.
    storage.setItem(VISIT_STORAGE_KEY, JSON.stringify({ id, activeAt: now }));
    return { id, started: !reuse };
  } catch {
    return null; // Storage disabled, quota exceeded, or UUID unavailable: do not collect v2.
  }
}

export const VISIT_SOURCES = [
  "facebook","threads","instagram","x","youtube","whatsapp","binance","linkedin","tiktok","newsletter",
] as const;
export const VISIT_CAMPAIGNS = ["artigos","formacao","elite","select","private","mercado","educacao","canal-formiga","canal-lobo"] as const;
const campaignLookup = new Set<string>(VISIT_CAMPAIGNS);
export const VISIT_MEDIA = ["social","paid_social","email","referral","video"] as const;
const SOURCE_ALIAS = new Map([["fb","facebook"],["ig","instagram"],["twitter","x"]]);
const MEDIUM_ALIAS = new Map([["paid-social","paid_social"],["e-mail","email"]]);
const sourceLookup = new Set<string>(VISIT_SOURCES), mediumLookup = new Set<string>(VISIT_MEDIA);
type UTMInput = { source?: unknown; medium?: unknown; campaign?: unknown };

function enumToken(value: unknown, aliases: ReadonlyMap<string,string>, allowed: ReadonlySet<string>): string | null {
  if (typeof value !== "string" || value.length > 48) return null;
  const token = value.trim().toLowerCase();
  const mapped = aliases.get(token) ?? token;
  return allowed.has(mapped) ? mapped : null;
}
const campaignPattern = /^[a-z]{2,24}(?:[-_][a-z]{2,24}){0,3}$/;

/** Approved sets are administrator-controlled configuration, never from request parameters. Only the closed public campaign codes are accepted. */
export function normalizeVisitUtm(input: UTMInput, approved: ReadonlySet<string> = campaignLookup) {
  const source = enumToken(input.source, SOURCE_ALIAS, sourceLookup);
  const medium = enumToken(input.medium, MEDIUM_ALIAS, mediumLookup);
  let campaign: string | null = null;
  if (typeof input.campaign === "string" && input.campaign.length <= 48) {
    const token = input.campaign.trim().toLowerCase();
    if (campaignPattern.test(token) && approved.has(token) && campaignLookup.has(token)) campaign = token;
  }
  return { source, medium, campaign };
}

/** Caller must already have opt-in and a fresh visit. Never transmit the query string. */
export function readFirstTouchUtm(search: string, approved?: Set<string>) {
  if (search.length > 1024) return normalizeVisitUtm({});
  const params = new URLSearchParams(search);
  function single(key: string) {
    const values = params.getAll(key);
    return values.length === 1 ? values[0] : null;
  }
  return normalizeVisitUtm({ source: single("utm_source"), medium: single("utm_medium"), campaign: single("utm_campaign") }, approved);
}

export const VISIT_PATH_GROUPS = [
  "/","/artigos","/analise-de-mercado","/mercados","/formacao","/sinais","/canais-whatsapp","/select","/private","/servicos","/sobre","/idioma","/partners",
] as const;
const routeGroups = new Set<string>(VISIT_PATH_GROUPS);
const locales = new Set("pt en es fr de it ar fa hi ur bn tr ru id vi th tl zh ja ko pl he uk ms".split(" "));

/** Aggregate route families only. Reject unknown paths and discard per-resource IDs/slugs, query and fragment. */
export function visitPathGroup(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 500 || !input.startsWith("/") ||
      input.startsWith("//") || input.includes("\\") || /[\u0000-\u001f\u007f]/.test(input)) return null;
  const path = input.split(/[?#]/, 1)[0];
  const parts = path.slice(1).split("/");
  if (locales.has(parts[0])) parts.shift();
  const first = parts[0] ?? "";
  if (first === "" && parts.some(Boolean)) return null;
  const group = "/" + first;
  return routeGroups.has(group) ? group : null;
}

type CountrySource = "cdn" | "timezone" | "locale" | "unknown";
const isoCountries = new Set("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" "));
const timezones = new Map([
  ["America/Sao_Paulo","BR"],["America/Fortaleza","BR"],["America/Belem","BR"],["America/Argentina/Buenos_Aires","AR"],
  ["America/Mexico_City","MX"],["America/New_York","US"],["America/Los_Angeles","US"],["America/Toronto","CA"],
  ["Europe/Lisbon","PT"],["Europe/Madrid","ES"],["Europe/London","GB"],["Europe/Paris","FR"],["Europe/Berlin","DE"],
  ["Asia/Kolkata","IN"],["Asia/Calcutta","IN"],["Asia/Karachi","PK"],["Asia/Dhaka","BD"],["Asia/Tokyo","JP"],
  ["Asia/Seoul","KR"],["Asia/Shanghai","CN"],["Asia/Hong_Kong","HK"],["Asia/Singapore","SG"],
  ["Australia/Sydney","AU"],["Pacific/Auckland","NZ"],
]);
function countryCode(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 8) return null;
  const code = value.trim().toUpperCase();
  return isoCountries.has(code) ? code : null;
}
/**
 * trustedCdnCountry must be supplied by server-side code only after proxy trust is established.
 * There is no reader for arbitrary caller headers/body in this preparation.
 * Locale requires an explicit valid region (e.g. pt-BR); bare language is not a country.
 */
export function resolveVisitCountry(input: {
  trustedCdnCountry?: unknown; timezone?: unknown; locale?: unknown;
}): { countryCode: string | null; countrySource: CountrySource } {
  const edge = countryCode(input.trustedCdnCountry);
  if (edge) return { countryCode: edge, countrySource: "cdn" };
  const tz = typeof input.timezone === "string" && input.timezone.length < 64
    ? timezones.get(input.timezone.trim()) : null;
  if (tz) return { countryCode: tz, countrySource: "timezone" };
  if (typeof input.locale === "string" && input.locale.length <= 20) {
    const explicit = /^[a-z]{2,3}(?:-[a-z]{4})?-([a-z]{2})$/i.exec(input.locale.trim());
    const localeCountry = countryCode(explicit?.[1]);
    if (localeCountry) return { countryCode: localeCountry, countrySource: "locale" };
  }
  return { countryCode: null, countrySource: "unknown" };
}

