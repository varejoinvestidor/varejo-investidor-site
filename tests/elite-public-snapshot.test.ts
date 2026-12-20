import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeStaticEliteMonthsIntoHub } from "../src/elite/mergeStaticEliteMonths";
import type { HubOperation } from "../src/elite/mapToHub";
import {
  ELITE_LIVE_MAX_AGE_MS,
  ELITE_SNAPSHOT_MAX_AGE_MS,
  eliteHistoryPayload,
  eliteSourceAt,
  publishEliteSnapshot,
  type ConfirmedEliteSnapshot,
  type EliteHistoryData,
} from "../src/elite/publicEliteSnapshot";

const confirmedAt = "2026-12-01T14:30:00.000Z";
const timestamp = Date.parse(confirmedAt);
const elite: HubOperation = {
  asset: "XAU/USD", direction: "Compra", status: "active", result: "Em andamento", pips: 0,
  date: "Dezembro/2026", updatedAt: "", reportMonth: "Dezembro/2026", signalNumber: 123,
  entryPrice: 4000, takePrice: 4010, stopPrice: 3980, takePips: 100, stopPips: -200, signalTier: "elite",
};
const free: HubOperation = { ...elite, signalTier: "free", signalNumber: 124 };
const archive = mergeStaticEliteMonthsIntoHub<EliteHistoryData>({ monthly: [], completedOperations: [] });
const fixture: ConfirmedEliteSnapshot = {
  confirmedAt, monthly: [], completedOperations: [{ ...elite, status: "closed", pips: 100 }],
  activeOperations: [elite, free], traderPerformance: [], trend: { week: [], month: [] },
};

test("confirmed source can report live signals while protected Elite levels are not serialized", () => {
  const live = publishEliteSnapshot(fixture, archive, timestamp + ELITE_LIVE_MAX_AGE_MS - 1);
  assert.deepEqual(live.source, { state: "current", confirmedAt });
  assert.equal(live.activeOperations?.length, 2);
  assert.equal(live.activeOperations?.[0]?.entryPrice, 4000);
  assert.equal(live.activeOperations?.[0]?.takePrice, null);
  assert.equal(live.activeOperations?.[0]?.stopPrice, null);
  assert.equal(live.activeOperations?.[0]?.takePips, 0);
  assert.equal(live.activeOperations?.[1]?.takePrice, 4010);
  assert.equal(live.completedOperations[0]?.pips, 100);
  assert.equal(live.completedOperations[0]?.takePrice, null);
  assert.equal(fixture.activeOperations[0]?.takePrice, 4010);

  const response = eliteHistoryPayload(live);
  assert.equal("activeOperations" in response, false);
  assert.equal("trend" in response, false);
  assert.equal("traderPerformance" in response, false);
  assert.deepEqual(response.source, live.source);
});

test("expired live data yields a timestamped history snapshot with no active fields", () => {
  const snapshot = publishEliteSnapshot(fixture, archive, timestamp + ELITE_LIVE_MAX_AGE_MS);
  assert.deepEqual(snapshot.source, { state: "snapshot", confirmedAt });
  assert.equal("activeOperations" in snapshot, false);
  assert.equal("traderPerformance" in snapshot, false);
  assert.equal("trend" in snapshot, false);
  assert.equal(snapshot.completedOperations[0]?.pips, 100);
});

test("cold failure, invalid timestamps and expired history provide only verified archive", () => {
  for (const input of [undefined, fixture, { ...fixture, confirmedAt: "invalid" }]) {
    const fallback = publishEliteSnapshot(input, archive, timestamp + ELITE_SNAPSHOT_MAX_AGE_MS);
    assert.deepEqual(fallback.source, { state: "archive", confirmedAt: null });
    assert.deepEqual(fallback.monthly.map(({ year, monthIndex }) => [year, monthIndex]), [[2018, 7], [2018, 8], [2022, 8]]);
    assert.ok(fallback.completedOperations.length > 0);
    assert.equal("activeOperations" in fallback, false);
    assert.equal(fallback.stats, undefined);
  }
  assert.deepEqual(eliteSourceAt(confirmedAt, timestamp - 1), { state: "archive", confirmedAt: null });
});

import { composeMonthReportPage } from "../src/elite/loadMonthReportPage";
import type { EliteMonthlyReportRow } from "../src/elite/types";

test("missing or stale monthly source does not invent a finalized month or zeroes", () => {
  const cold = { source: { state: "archive", confirmedAt: null } as const, snapshot: undefined, archive };
  const missing = composeMonthReportPage("novembro-2026", cold);
  assert.equal(missing?.summary, null);
  assert.equal(missing?.statusLabel, null);
  assert.equal(missing?.source.state, "unavailable");
  const legacy = composeMonthReportPage("agosto-2018", cold);
  assert.equal(legacy?.source.state, "archive");
  assert.ok((legacy?.summary?.signals ?? 0) > 0);
  assert.ok(legacy?.operations.every((operation) => operation.status === "closed"));

  const activeSource = { state: "current", confirmedAt } as const;
  const verifiedEmptyMonth: EliteMonthlyReportRow = {
    id: "public-month", year: 2026, month_index: 10, month_label: "Novembro",
    signals: 0, pips: 0, result_label: "0 pips", status_label: "Finalizado", assets: [],
  };
  const verified = { ...fixture, rawMonthRows: [verifiedEmptyMonth], rawOperationRows: [] };
  assert.equal(composeMonthReportPage("outubro-2026", { ...cold, source: activeSource, snapshot: verified }), null);

  for (const state of ["current", "snapshot"] as const) {
    const confirmed = composeMonthReportPage("novembro-2026", {
      ...cold,
      source: { state, confirmedAt },
      snapshot: verified,
    });
    assert.equal(confirmed?.summary?.signals, 0);
    assert.equal(confirmed?.summary?.totalPipsLabel, "0 pips");
    assert.equal(confirmed?.source.confirmedAt, confirmedAt);
  }
});

import { prepareEliteArchiveRow } from "../src/elite/publicEliteSnapshot";
import { packPublicEliteCache, unpackPublicEliteCache } from "../src/elite/publicEliteCacheCodec";
import { aggregateStats } from "../src/elite/mapToHub";
import type { EliteOperationRow } from "../src/elite/types";

test("confirmed empty statistics do not invent a trade count", () => {
  assert.equal(aggregateStats([], []).totalSignals, 0);
  const empty = publishEliteSnapshot(undefined, { monthly: [], completedOperations: [] }, timestamp);
  assert.equal(empty.source.state, "unavailable");
});

test("public snapshot strips reserved levels before caching and keeps resolved pips", () => {
  const row: EliteOperationRow = {
    id: "private-id", asset: "EUR/USD", status: "closed", direction: "Compra",
    signal_tier: "elite", show_public: true, sort_order: 0, traded_on: "2026-10-01", report_month: "Outubro/2026",
    signal_number: 12, result_pips: 0, result_label: "", updated_label: "", entry_price: 1.10,
    take_price: 1.11, stop_price: 1.095, close_outcome: "take",
  };
  const safe = prepareEliteArchiveRow(row, 1);
  assert.equal(safe.id, "1");
  assert.equal(safe.take_price, null);
  assert.equal(safe.stop_price, null);
  assert.ok(safe.result_pips > 0);
  const sample = Array.from({ length: 4800 }, (_, i) => ({ ...safe, id: String(i) }));
  const packed = packPublicEliteCache(sample);
  assert.ok(packed.length < 900_000);
  assert.deepEqual(unpackPublicEliteCache(packed), sample);
});

import { embeddedEliteHistory, getBundledEliteDashboard } from "../src/elite/elitePublishedHistory";

test("cold and expired live caches retain finalized admin results without any prices", () => {
  const fallback = publishEliteSnapshot(fixture, embeddedEliteHistory, timestamp + ELITE_SNAPSHOT_MAX_AGE_MS);
  assert.equal(fallback.source.state, "archive");
  assert.ok(fallback.archivedAt);
  assert.ok(fallback.monthly.length > 56);
  const november = composeMonthReportPage("novembro-2026", { source: fallback.source, snapshot: undefined, archive: embeddedEliteHistory });
  assert.ok(november?.summary);
  assert.equal(november.summary.active, 0);
  assert.equal(november.operations.length, november.summary.signals);
  assert.ok(november.operations.every(row => row.status === "closed" && row.entry_price === null && row.take_price === null && row.stop_price === null));
  assert.equal("activeOperations" in fallback, false);
  assert.equal("trend" in fallback, false);
  const overview = getBundledEliteDashboard();
  assert.equal(overview.completedOperations.length, 0);
  assert.ok(Buffer.byteLength(JSON.stringify(overview)) < 24_000);
  assert.equal(Object.values(overview.assetCounts).reduce((sum, count) => sum + count, 0), fallback.completedOperations.length);
});

test("equivalent numeric and named admin months are displayed together", () => {
  const base = { ...fixture, rawMonthRows: [], rawOperationRows: [] as EliteOperationRow[] };
  base.rawOperationRows.push({
    id: "db-row", asset: "XAU/USD", direction: "Compra", status: "closed", signal_tier: "elite",
    result_pips: 35, result_label: "+35 pips", report_month: "11/2026", traded_on: null, updated_label: "",
    sort_order: 0, show_public: true, signal_number: 123, entry_price: null, take_price: null, stop_price: null,
    close_outcome: "manual",
  });
  const month = composeMonthReportPage("novembro-2026", { source: { state: "current", confirmedAt }, snapshot: base, archive });
  assert.equal(month?.operations.length, 1);
  assert.equal(month?.summary?.totalPips, 35);
});

test("the official ordinal is separate from totals and absent from stale archives and history API", () => {
  const withOrdinal = { ...fixture, latestOfficialSignalNumber: 4515 };
  const fresh = publishEliteSnapshot(withOrdinal, archive, timestamp + 2000);
  assert.equal(fresh.latestOfficialSignalNumber, 4515);
  assert.equal(fresh.completedOperations.length, 1);
  assert.equal(fresh.completedOperations[0]?.takePrice, null);
  assert.equal(eliteHistoryPayload(fresh).latestOfficialSignalNumber, undefined);
  assert.equal(publishEliteSnapshot(withOrdinal, archive, timestamp + ELITE_SNAPSHOT_MAX_AGE_MS).latestOfficialSignalNumber, undefined);
});
