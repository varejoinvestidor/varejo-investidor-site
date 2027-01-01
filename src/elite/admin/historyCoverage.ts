import { monthLabelFromIndex, parseReportMonth } from "../reportMonth";
import type { EliteMonthlyReportRow, EliteOperationRow } from "../types";
import type { HistoricalReview } from "./historicalReview";

// Total declarado pelo responsável pelo canal em 29/12/2026.
// Não representa uma contagem certificada do banco.
export const HISTORICAL_SIGNAL_REFERENCE = 4531;
const FIRST_MONTH = 2018 * 12 + 7;
export type CoverageOperation = Pick<EliteOperationRow, "report_month" | "signal_number" | "show_public">;
export type CoverageStatus = "empty" | "current-empty" | "summary" | "partial" | "no-summary" | "divergent" | "private" | "unnumbered" | "matching";
export type CoverageMonth = {
  key: string; year: number; monthIndex: number; label: string;
  total: number; published: number; unnumbered: number;
  consolidated: number | null; status: CoverageStatus; current: boolean;
};
export const COVERAGE_LABELS: Record<CoverageStatus, string> = {
  empty: "Sem dados históricos", "current-empty": "Mês atual sem registros", summary: "Só consolidado", partial: "Detalhes insuficientes",
  "no-summary": "Sem consolidado", divergent: "Conferir divergência", private: "Registros privados", unnumbered: "Atribuir número oficial", matching: "Contagens iguais",
};

export function getHistoryCoverage(operations: CoverageOperation[], monthly: EliteMonthlyReportRow[], now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric", month: "numeric" }).formatToParts(now);
  const current = Number(parts.find(p => p.type === "year")?.value) * 12 + Number(parts.find(p => p.type === "month")?.value) - 1;
  const validPeriod = (year: number, index: number) =>
    Number.isSafeInteger(year) && Number.isInteger(index) && index >= 0 && index < 12 &&
    year * 12 + index >= FIRST_MONTH && year * 12 + index <= current;
  const counts = new Map<number, { total: number; published: number; unnumbered: number }>();
  const summaries = new Map<number, EliteMonthlyReportRow[]>();
  const assigned = new Set<number>();
  let unnumbered = 0, invalidMonths = 0, maxNumber = HISTORICAL_SIGNAL_REFERENCE;
  for (const op of operations) {
    const n = op.signal_number;
    const validNumber = typeof n === "number" && Number.isSafeInteger(n) && n > 0;
    if (validNumber) {
      assigned.add(n);
      maxNumber = Math.max(maxNumber, n);
    } else unnumbered++;
    const month = parseReportMonth(op.report_month);
    if (!month || !validPeriod(month.year, month.month_index)) { invalidMonths++; continue; }
    const key = month.year * 12 + month.month_index;
    const row = counts.get(key) ?? { total: 0, published: 0, unnumbered: 0 };
    row.total++;
    if (op.show_public) row.published++;
    if (!validNumber) row.unnumbered++;
    counts.set(key, row);
  }
  for (const row of monthly) {
    if (!validPeriod(row.year, row.month_index)) continue;
    const key = row.year * 12 + row.month_index;
    const currentRows = summaries.get(key) ?? [];
    currentRows.push(row);
    summaries.set(key, currentRows);
  }
  const missingRanges: { from: number; to: number }[] = [];
  let cursor = 1;
  for (const n of [...assigned].sort((a, b) => a - b)) {
    if (n > cursor) missingRanges.push({ from: cursor, to: n - 1 });
    cursor = n + 1;
  }
  if (cursor <= maxNumber) missingRanges.push({ from: cursor, to: maxNumber });
  const months: CoverageMonth[] = [];
  for (let key = FIRST_MONTH; key <= current; key++) {
    const year = Math.floor(key / 12), monthIndex = key % 12;
    const { total, published, unnumbered: pendingNumbers } = counts.get(key) ?? { total: 0, published: 0, unnumbered: 0 };
    const records = summaries.get(key) ?? [];
    const raw = records[0]?.signals;
    const consolidated = records.length === 1 && typeof raw === "number" && Number.isSafeInteger(raw) && raw >= 0 ? raw : null;
    let status: CoverageStatus;
    if (records.length > 0 && consolidated === null) status = "divergent";
    else if (total === 0 && consolidated === null) status = key === current ? "current-empty" : "empty";
    else if (total === 0) status = "summary";
    else if (consolidated === null) status = "no-summary";
    else if (total < consolidated) status = "partial";
    else if (published !== consolidated) status = "divergent";
    else if (total > published) status = "private";
    else if (pendingNumbers > 0) status = "unnumbered";
    else status = "matching";
    months.push({ key: String(key), year, monthIndex, label: monthLabelFromIndex(monthIndex) + "/" + year,
      total, published, unnumbered: pendingNumbers, consolidated, status, current: key === current });
  }
  return {
    months, documented: operations.length, assigned: assigned.size, unnumbered, invalidMonths,
    sequenceUpperBound: maxNumber, missingNumbers: maxNumber - assigned.size, missingRanges, nextSignal: maxNumber + 1,
  };
}
export type HistoryCoverage = ReturnType<typeof getHistoryCoverage> & { archiveReview?: HistoricalReview };
