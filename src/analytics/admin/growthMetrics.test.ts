import test from "node:test";
import assert from "node:assert/strict";
import { analyticsMetric } from "./growthMetrics";
import { resolveAnalyticsRange } from "../periods";
test("distingue ausência de fonte de zero real", () => {
  for (const v of [undefined, null, Number.NaN, -1, Infinity]) assert.equal(analyticsMetric(v), "N/D");
  assert.equal(analyticsMetric(0), "0");
  assert.equal(analyticsMetric(1234), "1.234");
});
test("recortes 30, 60 e 90 dias compartilham a mesma data de corte", () => {
  const date = new Date("2026-12-22T15:00:00Z");
  for (const days of [30, 60, 90]) {
    const range = resolveAnalyticsRange(days + 'd', date);
    assert.equal(range.to.toISOString(), "2026-12-23T03:00:00.000Z");
    assert.equal((range.to.getTime() - range.from.getTime()) / 86400000, days);
  }
});
