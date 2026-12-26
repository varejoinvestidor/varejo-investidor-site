/** Limit the report to the periods actually offered by the admin UI. */
export function parseArticleReportDays(value: unknown): 7 | 30 | 90 {
  return value === "7" ? 7 : value === "90" ? 90 : 30;
}
