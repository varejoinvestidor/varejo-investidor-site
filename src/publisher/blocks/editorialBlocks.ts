export const CHART_NODE = "publisherChart3d";
export const INLINE_BANNER_NODE = "publisherInlineBanner";
export const MAX_CHART_ROWS = 8;
const VALUE_LIMIT = 1_000_000_000_000;
const safeText = (input: unknown, max: number) => typeof input === "string" ? input.trim().slice(0, max) : "";
const row = (input: unknown): Record<string, unknown> => input && typeof input === "object" && !Array.isArray(input)
  ? input as Record<string, unknown> : {};

export type ChartPoint = { label: string; value: number };
export type ChartData = { title: string; unit: string; points: ChartPoint[] };
export const INLINE_BANNER_PRESETS = ["formiga", "lobo", "elite", "educacao", "select", "private"] as const;
export type InlineBannerPreset = (typeof INLINE_BANNER_PRESETS)[number];
export type InlineBannerData = { image: string; alt: string; href: string; preset?: InlineBannerPreset; scale?: 75 | 100 };
export function isInlineBannerPreset(value: unknown): value is InlineBannerPreset {
  return typeof value === "string" && (INLINE_BANNER_PRESETS as readonly string[]).includes(value);
}

export function inlineBannerPresetsInContent(content: unknown): Set<InlineBannerPreset> {
  const presets = new Set<InlineBannerPreset>();
  function visit(input: unknown, depth: number) {
    if (depth > 14) return;
    const node = row(input);
    if (node.type === INLINE_BANNER_NODE) {
      const data = validateInlineBanner(row(node.attrs).data);
      if (data?.preset) presets.add(data.preset);
    }
    if (Array.isArray(node.content)) node.content.forEach((child) => visit(child, depth + 1));
  }
  visit(content, 0);
  return presets;
}

export function validateChart(input: unknown): ChartData | null {
  const data = row(input);
  const title = safeText(data.title, 120);
  const unit = safeText(data.unit, 32);
  if (!title || !Array.isArray(data.points) || data.points.length < 2 || data.points.length > MAX_CHART_ROWS) return null;
  const points: ChartPoint[] = [];
  for (const point of data.points) {
    const p = row(point);
    const label = safeText(p.label, 36);
    if (!label || typeof p.value !== "number" || !Number.isFinite(p.value) || Math.abs(p.value) > VALUE_LIMIT) return null;
    points.push({ label, value: Object.is(p.value, -0) ? 0 : p.value });
  }
  return { title, unit, points };
}

export function parseChartValue(input: string): number | null {
  const value = input.trim();
  // Values are entered individually; thousands separators are deliberately unsupported.
  if (!/^[+\-−]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value)) return null;
  const number = Number(value.replace("−", "-").replace(",", "."));
  return Number.isFinite(number) && Math.abs(number) <= VALUE_LIMIT ? number : null;
}

export function chartScale(points: ChartPoint[]) {
  const min = Math.min(0, ...points.map(({ value }) => value));
  const max = Math.max(0, ...points.map(({ value }) => value));
  if (min === max) return { lower: 0, upper: 1, ticks: [0, .25, .5, .75, 1] };
  // Scientific notation keeps decimal series useful without adding an artificial unit.
  const nominal = (max - min) / 5;
  if (!nominal || nominal < 1e-12) return { lower: Math.min(0, min), upper: Math.max(0, max), ticks: [min, 0, max].filter((x, i, a) => a.indexOf(x) === i) };
  const magnitude = 10 ** Math.floor(Math.log10(nominal));
  const ratio = nominal / magnitude;
  const step = (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10) * magnitude;
  const bottom = Math.floor(min / step);
  const top = Math.ceil(max / step);
  const ticks = Array.from({ length: top - bottom + 1 }, (_, i) => Number(((bottom + i) * step).toPrecision(12)));
  return { lower: ticks[0], upper: ticks[ticks.length - 1], ticks };
}

function safeHttpUrl(input: unknown) {
  if (typeof input !== "string" || input.length > 1600) return "";
  const value = input.trim();
  if (!value || /[\u0000-\u001f\u007f\\]/.test(value)) return "";
  if (value.startsWith("/") && !value.startsWith("//") && !/^\/%(?:2f|5c)/i.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

export function validateInlineBanner(input: unknown): InlineBannerData | null {
  const data = row(input);
  const image = safeHttpUrl(data.image);
  const href = data.href == null || data.href === "" ? "" : safeHttpUrl(data.href);
  const alt = safeText(data.alt, 170);
  if (!image || !alt || (data.href && !href)) return null;
  return {
    image, alt, href,
    ...(isInlineBannerPreset(data.preset) ? { preset: data.preset } : {}),
    ...(data.scale === 75 ? { scale: 75 as const } : {}),
  };
}

export function parseBlockAttribute(value: string | null): unknown {
  if (!value || value.length > 6_000) return null;
  try { return JSON.parse(value); } catch { return null; }
}

export const EXAMPLE_LIQUIDITY_CHART: ChartData = {
  title: "Saldo de caixa por etapa",
  unit: "R$ mil",
  points: [{ label: "Hoje", value: 300 }, { label: "Dia 30", value: 120 }, { label: "Dia 60", value: -20 }, { label: "Dia 90", value: -320 }],
};

/** An explicit VI educational/channel journey takes priority over automatic channels.
 * Unrelated broker banners and decorative art must not change existing channel logic.
 */
export function hasExplicitArticleBanner(content: unknown, banners: readonly unknown[]): boolean {
  const ownJourney=(input:unknown):boolean=>{
    const data=row(input);
    if(isInlineBannerPreset(data.preset))return true;
    const href=safeHttpUrl(data.href);
    if(!href)return false;
    try{
      const url=new URL(href,"https://www.varejoinvestidor.com");
      return url.origin==="https://www.varejoinvestidor.com"&&/^\/(?:[a-z]{2,3}\/)?(?:educacao|nivel-harpia)\/?$/.test(url.pathname);
    }catch{return false;}
  };
  if (banners.some(ownJourney)) return true;
  function visit(input: unknown, depth: number): boolean {
    if (depth > 14) return false;
    const node = row(input);
    if (node.type === INLINE_BANNER_NODE && ownJourney(validateInlineBanner(row(node.attrs).data))) return true;
    return Array.isArray(node.content) && node.content.some(child => visit(child, depth + 1));
  }
  return visit(content, 0);
}
