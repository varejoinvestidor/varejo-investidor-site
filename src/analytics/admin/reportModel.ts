import { resolveAnalyticsRange } from "../periods";
import type { AnalyticsTimeseriesRow } from "../types";

export const REPORT_GRAINS = [
  { key: "day", label: "Dia", bucket: "Dia" },
  { key: "week", label: "Semana", bucket: "Início da semana" },
  { key: "month", label: "Mês", bucket: "Início do mês" },
] as const;

export type ReportGrain = (typeof REPORT_GRAINS)[number]["key"];

export function reportGrain(value: string | undefined, fallback: ReportGrain): ReportGrain {
  return REPORT_GRAINS.find(({ key }) => key === value)?.key ?? fallback;
}

export function buildReportWindows(period?: string, now = new Date()) {
  const range = resolveAnalyticsRange(period, now);
  const currentThrough = new Date(Math.min(+range.to, +now));
  const duration = +range.to - +range.from;
  return {
    range,
    currentThrough,
    previousFrom: new Date(+range.from - duration),
    previousThrough: new Date(+currentThrough - duration),
  };
}

const DATE = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  dateStyle: "short",
  timeStyle: "short",
});
const PERCENT = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
export function formatReportWindow(from: Date, to: Date) {
  return `${DATE.format(from)} a ${DATE.format(to)}`;
}

export function compareReportValue(current?: number, previous?: number) {
  if (current === undefined || previous === undefined) return { text: "Comparativo indisponível", direction: "none" };
  if (previous === 0) return current === 0
    ? { text: "Sem variação", direction: "none" }
    : { text: "Sem base anterior", direction: "none" };
  const difference = (current - previous) / previous;
  return {
    text: difference === 0 ? "Sem variação" : PERCENT.format(difference),
    direction: difference > 0 ? "up" : difference < 0 ? "down" : "none",
  };
}

/** Only aggregate numbers and ISO dates are exported. Discard malformed dates before writing spreadsheet cells. */
export function reportSeriesCsv(rows: AnalyticsTimeseriesRow[], grain: ReportGrain) {
  const bucket = REPORT_GRAINS.find(({ key }) => key === grain)?.bucket ?? "Dia";
  const safe = (n: number) => Number.isSafeInteger(n) && n >= 0 ? n : "";
  return [
    ["\uFEFF" + bucket, "Visualizações", "Cliques", "Sessões registradas"].join(";"),
    ...rows.filter(({ bucket }) => /^\d{4}-\d{2}-\d{2}$/.test(bucket))
      .map((row) => [row.bucket, safe(row.page_views), safe(row.clicks), safe(row.unique_sessions)].join(";")),
  ].join("\r\n") + "\r\n";
}
