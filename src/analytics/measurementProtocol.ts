import { SUPPORTED_LOCALES } from "../i18n/locales";
import { getEliteReportLocale } from "../data/eliteReportPaths";

/** A first-party policy choice, identical for all people choosing the same setting. Never a session identifier. */
export const CONSENT_VERSION = "analytics-choice-v1";
export const CONSENT_COOKIE = "vi_measurement_choice";
export const CONSENT_ALLOW = CONSENT_VERSION + ".allow";
export const CONSENT_DENY = CONSENT_VERSION + ".deny";
export const CONSENT_MAX_AGE = 90 * 24 * 60 * 60;

export function suppressAnalytics(headers: Headers) {
  return headers.get("sec-gpc")?.trim() === "1" || /^(yes|1)$/i.test(headers.get("dnt")?.trim() ?? "");
}
export function optedInCookie(headers: Headers): boolean {
  if (suppressAnalytics(headers)) return false;
  const values = (headers.get("cookie") ?? "").split(";").map(s => s.trim())
    .filter(s => s.startsWith(CONSENT_COOKIE + "="))
    .map(s => s.slice(CONSENT_COOKIE.length + 1));
  return values.length === 1 && values[0] === CONSENT_ALLOW;
}

export function sameOriginPost(request: Request): boolean {
  const actual = request.headers.get("origin");
  if (!actual || actual === "null") return false;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;
  try {
    const target = new URL(request.url), origin = new URL(actual);
    if (actual !== origin.origin || !["http:","https:"].includes(origin.protocol)) return false;
    if (actual === target.origin) return true;
    // Next may reconstruct request.url with an internal hostname (e.g. localhost)
    // rather than the public Host. Fail closed unless the browser explicitly
    // reports same-origin and its Origin matches the exact validated Host.
    if (fetchSite !== "same-origin" || origin.host !== request.headers.get("host")) return false;
    if (process.env.NODE_ENV !== "production") {
      return origin.protocol === target.protocol &&
        ["localhost","127.0.0.1","[::1]"].includes(origin.hostname) &&
        ["localhost","127.0.0.1","[::1]"].includes(target.hostname);
    }
    const allowedHosts = new Set(["www.varejoinvestidor.com","varejoinvestidor.com",
      process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL].filter(Boolean));
    return origin.protocol === "https:" && allowedHosts.has(origin.host);
  } catch { return false; }
}

export class AnalyticsBodyTooLarge extends Error {}
export async function readSmallAnalyticsJson(request: Request, limit: number): Promise<unknown> {
  const announced = request.headers.get("content-length");
  if (announced && Number(announced) > limit) throw new AnalyticsBodyTooLarge();
  if (!request.body || !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = "";
  try {
    while (true) {
      const read = await reader.read();
      if (read.done) break;
      received += read.value.byteLength;
      if (received > limit) {
        void reader.cancel().catch(() => {});
        throw new AnalyticsBodyTooLarge();
      }
      text += decoder.decode(read.value,{ stream:true });
    }
    return JSON.parse(text + decoder.decode());
  } finally { reader.releaseLock(); }
}

export const MEASUREMENT_ACTIONS = [
  "canal_formiga_banner_click",
  "canal_lobo_banner_click",
  "canal_elite_banner_click",
  "select_banner_click",
  "private_banner_click",
  "binance_banner_click",
  "base_educacional_banner_click",
  "artigos_lobo_banner",
  "select_faq_conversation_click",
  "select_faq_structure_click",
  "private_faq_analysis_click",
  "private_faq_team_click",
  "support_harpia_click",
  "artigos_video_play",
  "artigos_video_external",
] as const;
const safeActions = new Set<string>(MEASUREMENT_ACTIONS);
export function measureAction(value: unknown): string | null {
  return typeof value === "string" && safeActions.has(value) ? value : null;
}

// Only exact group values may reach the API/DB, never DOM labels, hrefs or dynamic identifiers.
export const MEASUREMENT_GROUPS = [
  "/","/artigos","/analise-de-mercado","/mercados","/formacao","/sinais","/canais-whatsapp","/select","/private","/servicos","/sobre","/idioma","/partners",
] as const;
const safeGroups = new Set<string>(MEASUREMENT_GROUPS);
export const MEASUREMENT_LOCALES = new Set<string>(SUPPORTED_LOCALES);
export function measurementLocale(path: string): string | null {
  if (!measurementPath(path)) return null;
  const reportLocale=getEliteReportLocale(path);
  if(reportLocale)return reportLocale;
  const prefix = path.slice(1).split("/")[0]?.toLowerCase();
  return prefix === "fil" ? "tl" : MEASUREMENT_LOCALES.has(prefix) ? prefix : "pt";
}
const aliases = new Map([
  ["educacao","/formacao"],["education","/formacao"],["nivel-formiga","/formacao"],["nivel-lobo","/formacao"],
  ["nivel-harpia","/formacao"],["articles","/artigos"],["forex","/mercados"],["acoes","/mercados"],
  ["cripto","/mercados"],["etfs","/mercados"],["ouro","/mercados"],["petroleo","/mercados"],
  ["fundos-imobiliarios","/mercados"],["commodities","/mercados"],
  ["relatorio-elite","/sinais"],["elite-report","/sinais"],["elite-research","/sinais"],["reporte-elite","/sinais"],["elite-report-hi","/sinais"],
]);
const privateSegments = new Set("admin afiliado api auth account conta login signin sign-in members membro membros checkout private painel area-de-membros painel-do-aluno privacidade".split(" "));
export function measurementPath(path: string): string | null {
  if (!path.startsWith("/") || path.includes("//") || path.length > 3000 || /[\\?#\u0000-\u0020]/.test(path)) return null;
  const parts = path.slice(1).split("/").filter(Boolean);
  const firstPart=parts[0]?.toLowerCase();
  if (firstPart === "fil" || MEASUREMENT_LOCALES.has(firstPart)) parts.shift();
  // Next can deliver a percent-encoded non-Latin article slug. Only admit exactly one valid
  // article slug, never pass it (or any arbitrary URL) to analytics; return the fixed group.
  if (path.includes("%")) {
    if (parts.length!==2 || parts[0]!=="artigos") return null;
    try {
      const slug=decodeURIComponent(parts[1]).normalize("NFC");
      if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]{0,239}$/u.test(slug) || privateSegments.has(slug.toLowerCase())) return null;
      return "/artigos";
    } catch { return null; }
  }
  if(path.length>500)return null;
  for(let i=0;i<parts.length;i++)parts[i]=parts[i].toLowerCase();
  if (parts.length === 1 && parts[0] === "private") return "/private";
  if (parts.some(p => privateSegments.has(p))) return null;
  const first = parts[0] ?? "";
  const group = aliases.get(first) ?? "/" + first;
  if (parts.length > 1 && group !== "/artigos" && group !== "/mercados") return null;
  return safeGroups.has(group) ? group : null;
}
export function validateMeasurementBody(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const p = input as Record<string, unknown>;
  if (typeof p.visitId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p.visitId)) return null;
  if (typeof p.group !== "string" || !safeGroups.has(p.group)) return null;
  if (p.kind === "click") {
    const action = measureAction(p.action);
    return action ? { kind:"click" as const, id:p.visitId, group:p.group, action } : null;
  }
  if (p.kind === "page_view") {
    if (typeof p.locale !== "string" || !MEASUREMENT_LOCALES.has(p.locale)) return null;
    return { kind:"page_view" as const, id:p.visitId, group:p.group,
      timezone: p.timezone, locale:p.locale, source:p.source, medium:p.medium, campaign:p.campaign };
  }
  return null;
}

