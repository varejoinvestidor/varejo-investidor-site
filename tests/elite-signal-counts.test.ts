import assert from "node:assert/strict";
import test from "node:test";
import { reconcileMonthlyFromOperations, PROVISIONAL_MONTH } from "../src/elite/reconcileMonthly";
import type { EliteMonthlyReportRow, EliteOperationRow } from "../src/elite/types";

const month: EliteMonthlyReportRow = {
  id: "monthly", year: 2026, month_index: 11, month_label: "Dezembro", signals: 9,
  pips: 0, result_label: "0 pips", status_label: "Finalizado", assets: [],
};
const row = (id: string, overrides: Partial<EliteOperationRow> = {}): EliteOperationRow => ({
  id, asset: "EUR/USD", direction: "Compra", status: "closed", signal_tier: "elite",
  show_public: true, traded_on: null, report_month: "Dezembro/2026", updated_label: "",
  sort_order: 0, signal_number: 4515, entry_price: null, take_price: null, stop_price: null,
  result_pips: 0, result_label: "0 pips", close_outcome: "manual",
  ...overrides,
});

test("partial source rows cannot overwrite an independently stored monthly summary", () => {
  const operations = [row("a"), row("a"), row("b", { status: "active", report_month: "12/2026", signal_number: null }), row("private", { show_public: false })];
  const [resolved] = reconcileMonthlyFromOperations([month], operations);
  assert.deepEqual(resolved,month);
  const [provisional] = reconcileMonthlyFromOperations([{...month,status_label:PROVISIONAL_MONTH}], operations);
  assert.equal(provisional!.signals,2);
  assert.equal(provisional!.status_label,PROVISIONAL_MONTH);
  assert.equal(provisional!.id,"monthly");
});

test("operations establish a missing month; the same signal number can recur historically", () => {
  const archive = { ...month, id: "archive", year: 2018 };
  const result = reconcileMonthlyFromOperations([archive], [row("a"), row("b", { report_month: "Janeiro/2027" })]);
  assert.deepEqual(result.map((r) => [r.year, r.month_index, r.signals]), [[2018, 11, 9], [2026, 11, 1], [2027, 0, 1]]);
  assert.equal(result[0], archive);
});

test("a private-only month does not produce a report or reveal its operations", () => {
  assert.deepEqual(reconcileMonthlyFromOperations([], [row("private", { show_public: false })]), []);
});


test("independent mixed-unit result labels survive even with matching row count",()=>{
  const mixed={...month,signals:1,result_label:"-10 pips; +9,52 pontos de índice"};
  assert.deepEqual(reconcileMonthlyFromOperations([mixed],[row("a")]),[mixed]);
});

test("provisional summary without current public source rows is omitted, not represented as zero",()=>{
  assert.deepEqual(reconcileMonthlyFromOperations([{...month,status_label:PROVISIONAL_MONTH}],[]),[]);
});
