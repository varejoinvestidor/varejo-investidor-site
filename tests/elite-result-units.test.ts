import assert from "node:assert/strict";
import test from "node:test";
import { formatManualResult, operationOutcomeValue, parseSeparateResult, resolveOperationPips } from "../src/elite/resolveOperationPips";
import { reconcileMonthlyFromOperations } from "../src/elite/reconcileMonthly";
import { summarizeMonthOperations } from "../src/elite/monthReportSummaries";
import { buildMonthScopedTrend } from "../src/elite/monthReportTrend";
import { mapMonthly, mapOperations, aggregateStats } from "../src/elite/mapToHub";
import { draftFromRow } from "../src/elite/admin/operationFormState";
import { projectEliteResearch } from "../src/elite/reportPreview.mjs";
import type { EliteOperationRow } from "../src/elite/types";
const row = (id: string, patch: Partial<EliteOperationRow> = {}): EliteOperationRow => ({
  id, asset: "XAU/USD", direction: "Compra", status: "closed", signal_tier: "elite",
  result_pips: 0, result_label: "0 pips", report_month: "Julho/2026", traded_on: "2026-07-17",
  updated_label: "", sort_order: 0, show_public: true, signal_number: null,
  entry_price: 100, take_price: null, stop_price: null, close_outcome: "manual", ...patch,
});
const rows = [
  row("pips", {result_pips: -140, result_label: "-140 pips"}),
  row("points", {asset:"US30", result_pips: 0, result_label:"+85,95 pontos"}),
  row("delta", {asset:"UNI/USD", result_pips:0,result_label:"-0,353 variação de preço"}),
  row("positive", {result_pips:20.9,result_label:"+20,9 pips"}),
  row("private", {result_pips:0,result_label:"-1000 pontos",show_public:false}),
];
const published = rows.filter(r => r.show_public);
test("explicit units are separate and their sign is preserved", () => {
  assert.deepEqual(parseSeparateResult("+85,95 pontos"), {value:85.95, unit:"points"});
  assert.deepEqual(parseSeparateResult("−0,353 variação de preço"), {value:-.353, unit:"price_delta"});
  assert.equal(parseSeparateResult("-140 pips"), null);
  assert.equal(operationOutcomeValue(rows[1]!), 85.95);
  assert.equal(operationOutcomeValue(rows[2]!), -.353);
  assert.deepEqual(resolveOperationPips({...rows[1]!,result_pips:85.95}), {pips:0,label:"+85,95 pontos"});
  assert.equal(resolveOperationPips(rows[0]!).pips, -140);
});
test("derived monthly report and projection separate pip and index totals", () => {
  const [month] = reconcileMonthlyFromOperations([], rows);
  assert.equal(month!.signals, 4);
  assert.equal(month!.pips, -119.1);
  assert.equal(month!.result_label, "-119,1 pips; +85,95 pontos em 1 operação de índice; 1 posição com variação de preço em separado");
  const {closed} = mapOperations(published);
  const monthly = mapMonthly([month!]);
  const p = projectEliteResearch({source:{state:"current",confirmedAt:"2026-12-30T12:00:00Z"},monthly,completedOperations:closed});
  assert.equal(p.periods[0].reportedPips,-119.1);
  assert.equal(p.periods[0].indexPoints,85.95);
  assert.equal(p.periods[0].documentedOperations,4);
  assert.equal(aggregateStats(closed,monthly).winRate,"50.0%");
});
test("month summary and trend include wins for points, losses for price changes", () => {
  const [month] = reconcileMonthlyFromOperations([], rows);
  const summary = summarizeMonthOperations("Julho/2026", rows, month!);
  assert.equal(summary.wins,2);assert.equal(summary.losses,2);
  assert.equal(summary.totalPips,-119.1);
  assert.equal(summary.byAsset.find(a=>a.asset==="US30")?.points,85.95);
  const trend = buildMonthScopedTrend(rows,2026,6,"month");
  assert.equal(trend.reduce((sum,p)=>sum+p.wins,0),2);
  assert.equal(trend.reduce((sum,p)=>sum+p.closed,0),4);
});
test("editing an imported position keeps the explicit unit when assigning a number", () => {
  for (const r of rows.slice(0,3)) {
    const draft = draftFromRow(r);
    assert.equal(formatManualResult(Number(draft.manualPips),draft.manualUnit),r.result_label);
  }
  assert.equal(draftFromRow(rows[1]!).manualUnit,"points");
  assert.equal(draftFromRow(rows[2]!).manualUnit,"price_delta");
});
