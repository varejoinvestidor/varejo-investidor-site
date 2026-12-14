import assert from "node:assert/strict";
import test from "node:test";
import { computeSignalPips, pipsBetween } from "../src/elite/pips";
import { resolveOperationPips } from "../src/elite/resolveOperationPips";
import type { EliteOperationRow } from "../src/elite/types";

test("BTC/USD divides the signed price-point variation by ten", () => {
  assert.equal(pipsBetween("BTC/USD", "Compra", 47000, 47100), 10);
  assert.equal(pipsBetween("BTCUSD", "Venda", 47794, 48138), -34.4);
  assert.equal(pipsBetween("XBT/USD", "Venda", 47662, 46987), 67.5);
  assert.equal(pipsBetween("BTC-USD", "Compra", 47000.25, 47002.25), 0.2);
});

test("other instruments retain their existing scale", () => {
  assert.equal(pipsBetween("ETH/USD", "Compra", 3000, 3100), 100);
  assert.equal(pipsBetween("XAU/USD", "Compra", 3700, 3710), 100);
  assert.equal(pipsBetween("EUR/USD", "Compra", 1.1, 1.101), 10);
  assert.equal(pipsBetween("US30", "Compra", 40000, 40024.5), 24.5);
});

const oldBtcRow: EliteOperationRow = {
  id: "fixture", asset: "BTC/USD", direction: "Venda", status: "closed",
  result_pips: 67, result_label: "+67 pips", report_month: "Dezembro/2026",
  traded_on: null, updated_label: "", sort_order: 0, show_public: false,
  signal_number: null, entry_price: 47662, take_price: 46989, stop_price: 48652,
  close_outcome: "manual",
};

test("new BTC/USD closes use the new scale; stored results are not reconverted", () => {
  const computed = computeSignalPips({
    asset: "BTC/USD", direction: "Venda", status: "closed",
    entry: 47662, take: 46989, stop: 48652, closeOutcome: "take",
  });
  assert.equal(computed.resultPips, 67.3);
  assert.equal(computed.stopPips, -99);
  assert.deepEqual(resolveOperationPips(oldBtcRow), { pips: 67, label: "+67 pips" });
  assert.deepEqual(resolveOperationPips({ ...oldBtcRow, close_outcome: "stop", result_pips: -33, result_label: "-33 pips" }), { pips: -33, label: "-33 pips" });
  assert.deepEqual(resolveOperationPips({ ...oldBtcRow, close_outcome: "take", result_pips: computed.resultPips, result_label: computed.resultLabel }), { pips: 67.3, label: "+67,3 pips" });
  assert.deepEqual(resolveOperationPips({ ...oldBtcRow, status: "active", result_label: "Em andamento" }), { pips: 0, label: "Em andamento" });
});
