import { parseReportMonth } from "../reportMonth";
import type { EliteOperationRow } from "../types";
import sources from "./historicalReviewSources.json";

export type ReviewReason = "cancelled" | "missing" | "contradiction";
export type HistoricalSource = {
  month: string; date: string; asset: string; direction: string; pips: number;
  outcome: string; status: string; reason: ReviewReason; local: number; source: string;
};
export type ReviewIndex = Pick<EliteOperationRow, "id" | "asset" | "traded_on" | "report_month">;
export type ReviewOperation = ReviewIndex & Pick<EliteOperationRow, "direction" | "result_pips" | "signal_number" | "status" | "show_public" | "close_outcome">;
export type ReviewState = "matched" | "changed" | "ambiguous" | "not-found";
export type HistoricalReviewCase = { source: HistoricalSource; state: ReviewState; operation: ReviewOperation | null };
export type HistoricalReview = { cases: HistoricalReviewCase[]; error: boolean };
export const reviewSources = sources as HistoricalSource[];
const normalAsset = (s: string) => s.trim().toUpperCase().replace(/[\/\s]/g, "");
const monthKey = (s: string) => {
  const m = parseReportMonth(s);
  return m ? m.year * 12 + m.month_index : null;
};
function identity(source: HistoricalSource, row: ReviewIndex) {
  return source.date === row.traded_on && normalAsset(source.asset) === normalAsset(row.asset)
    && monthKey(source.month) === monthKey(row.report_month);
}
export function historicalCandidateIds(index: ReviewIndex[], input = reviewSources): string[] {
  return [...new Set(index.filter(row => input.some(s => identity(s, row))).map(row => row.id))];
}
/** Matching only, not verification of the trade outcome or a write authorization. */
export function matchHistoricalReview(rows: ReviewOperation[], input = reviewSources): HistoricalReviewCase[] {
  const candidates = input.map(source => {
    const same = rows.filter(row => identity(source, row) && row.direction === source.direction);
    const exact = same.filter(row => typeof row.result_pips === "number" && Number.isFinite(row.result_pips)
      && Math.abs(row.result_pips - source.pips) <= 0.51);
    const state: ReviewState = exact.length === 1 ? "matched" : exact.length > 1 || same.length > 1 ? "ambiguous" : same.length === 1 ? "changed" : "not-found";
    return { source, state, operation: state === "matched" ? exact[0] : state === "changed" ? same[0] : null };
  });
  const claims = new Map<string, number>();
  for (const c of candidates) if (c.operation) claims.set(c.operation.id, (claims.get(c.operation.id) ?? 0) + 1);
  return candidates.map(c => c.operation && claims.get(c.operation.id)! > 1
    ? { ...c, state: "ambiguous", operation: null } : c);
}
