import assert from "node:assert/strict";
import { test } from "node:test";
import { compactEliteHistory } from "../src/elite/compactEliteHistory";
import { embeddedEliteHistory } from "../src/elite/elitePublishedHistory";

test("card summary preserves market totals while removing all trade rows", () => {
  const data = { ...embeddedEliteHistory, source: { state: "archive", confirmedAt: null } } as const;
  const result = compactEliteHistory(data);
  assert.equal(result.monthly.length, 59);
  assert.equal(result.completedOperations.length, 0);
  assert.equal(Object.values(result.assetCounts!).reduce((s, n) => s + n, 0), data.completedOperations.length);
  assert.equal(result.stats?.totalPips, data.stats?.totalPips);
  assert.equal(result.historyYearSeries?.at(-1)?.year, 2026);
  assert.ok(JSON.stringify(result).length < JSON.stringify(data).length / 40);
  assert.doesNotMatch(JSON.stringify(result), /entryPrice|takePrice|stopPrice|signalNumber/);
});
