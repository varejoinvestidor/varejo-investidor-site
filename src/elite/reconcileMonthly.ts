import { formatPipsLabel } from "./pips";
import { parseReportMonth } from "./reportMonth";
import { resolveOperationPips } from "./resolveOperationPips";
import type { EliteMonthlyReportRow, EliteOperationRow } from "./types";

type ParsedMonth = NonNullable<ReturnType<typeof parseReportMonth>>;
const monthKey = (year: number, index: number) => `${year}:${index}`;

export const PROVISIONAL_MONTH = "Provisório (operações)";
/** Stored summaries have independent provenance. Only explicitly provisional or missing months can be reconstructed from rows. */
export function reconcileMonthlyFromOperations(
  monthly: EliteMonthlyReportRow[],
  operations: EliteOperationRow[],
): EliteMonthlyReportRow[] {
  const groups = new Map<string, { parsed: ParsedMonth; rows: EliteOperationRow[] }>();
  const seenIds = new Set<string>();
  for (const operation of operations) {
    if (!operation.show_public || seenIds.has(operation.id)) continue;
    if (operation.status !== "active" && operation.status !== "closed") continue;
    const parsed = parseReportMonth(operation.report_month);
    if (!parsed) continue;
    seenIds.add(operation.id);
    const key = monthKey(parsed.year, parsed.month_index);
    const current = groups.get(key);
    if (current) current.rows.push(operation);
    else groups.set(key, { parsed, rows: [operation] });
  }

  const stored = new Map(monthly.map((row) => [monthKey(row.year, row.month_index), row]));
  const byMonth = new Map(monthly.filter(row=>row.status_label!==PROVISIONAL_MONTH).map((row) => [monthKey(row.year, row.month_index), row]));
  for (const [key, { parsed, rows }] of groups) {
    const previous = stored.get(key);
    if (previous && previous.status_label !== PROVISIONAL_MONTH) continue;
    const closed = rows.filter((row) => row.status === "closed");
    const pips = closed.reduce((sum, row) => sum + resolveOperationPips(row).pips, 0);
    byMonth.set(key, {
      id: previous?.id ?? `derived-${key}`,
      year: parsed.year,
      month_index: parsed.month_index,
      month_label: parsed.month_label,
      // Numeric signal labels repeat across archive months and are not totals.
      signals: rows.length,
      pips,
      result_label: formatPipsLabel(pips),
      status_label: PROVISIONAL_MONTH,
      assets: Array.from(new Set(rows.map((row) => row.asset).filter(Boolean))),
    });
  }
  return [...byMonth.values()].sort((a, b) => a.year - b.year || a.month_index - b.month_index);
}

