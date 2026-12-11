import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSignalArticle, signalArticleBounds } from "../src/elite/signalArticle";
import type { EliteOperationRow } from "../src/elite/types";
const row: EliteOperationRow = {
  id: "DB-ID-NEVER-PUBLIC", asset: "XAU/USD", direction: "Compra", status: "closed", signal_tier: "elite",
  result_pips: 100, result_label: "+100 pips", report_month: "Dezembro/2026", traded_on: "2026-12-11",
  updated_label: "staff-private-note", sort_order: 0, show_public: true, signal_number: 123,
  entry_price: 88888, take_price: 99999, stop_price: 77777, close_outcome: "manual",
};

test("article drafts include every public signal and truthful asset-specific denominators", () => {
  const bounds = signalArticleBounds("mensal", "2026-12-11")!;
  const draft = buildSignalArticle("mensal", bounds, [
    row, { ...row, signal_number: 124, result_pips: -40 }, { ...row, signal_number: 125, result_pips: 0 },
    { ...row, signal_number: 126, asset: "EUR/USD", status: "active" },
    { ...row, signal_number: 127, asset: "EUR/USD", result_pips: 0, result_label: "", close_outcome: null },
    { ...row, signal_number: 128, traded_on: null },
    { ...row, signal_number: 900, asset: "PRIVATE_ASSET", show_public: false },
    { ...row, signal_number: 901, traded_on: "2027-01-01" },
  ]);
  assert.match(draft!.subtitle, /6 sinais públicos · 5 encerrados · 1 em andamento/);
  const body = JSON.stringify(draft);
  for (const value of ["#123", "#124", "#125", "#126", "#127", "#128"]) {
    assert.ok(body.includes(value), value);
  }
  assert.match(body, /50% \(2\/4\)/);
  assert.match(body, /\+160 pips/);
  assert.match(body, /sem dia/);
  assert.match(body, /Não confirmado/);
  assert.doesNotMatch(body, /PRIVATE_ASSET|#900|#901|88888|99999|77777|DB-ID|staff-private-note/);
  assert.equal(draft!.content.content.filter(x => x.type === "table").length, 2);
});

test("weekly recorte excludes records without day and accepts only real calendar dates", () => {
  assert.equal(signalArticleBounds("mensal", "2026-02-30"), null);
  assert.equal(signalArticleBounds("__proto__", "2026-12-11"), null);
  const week = signalArticleBounds("semanal", "2026-12-11")!;
  assert.deepEqual(week, { from: "2026-12-07", last: "2026-12-13", until: "2026-12-14" });
  const draft = buildSignalArticle("semanal", week, [row, { ...row, traded_on: null, signal_number: 128 }]);
  assert.match(JSON.stringify(draft), /1 registros sem dia/);
  assert.doesNotMatch(JSON.stringify(draft), /#128/);
  assert.equal(buildSignalArticle("semanal", week, [{ ...row, show_public: false }]), null);
});
