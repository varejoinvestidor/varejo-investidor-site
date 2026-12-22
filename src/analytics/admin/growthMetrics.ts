const integerFormat = new Intl.NumberFormat("pt-BR");
export function analyticsMetric(value?: number | null): string {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? integerFormat.format(value) : "N/D";
}
