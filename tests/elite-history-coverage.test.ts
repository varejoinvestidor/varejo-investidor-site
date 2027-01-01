import assert from "node:assert/strict";
import { getHistoryCoverage } from "../src/elite/admin/historyCoverage";
import type { EliteMonthlyReportRow } from "../src/elite/types";
const op = (report_month: string, signal_number: number | null, show_public = true) => ({report_month, signal_number, show_public});
const report = (month_index: number, signals: number): EliteMonthlyReportRow => ({
  id: String(month_index), year: 2018, month_index, month_label: "", signals, pips: 0, result_label: "", status_label: "", assets: [],
});
const result = getHistoryCoverage(
  [op("9/2018", 1), op("Outubro/2018", 2, false), op("Outubro/2018", null),
   op("Novembro/2018", 3), op("Novembro/2018", 3), op("Dezembro/2018", 4535),
   op("13/2018", 4)],
  [report(7, 15), report(8, 3), report(9, 2), report(10, 2)],
  new Date("2019-01-02T12:00:00Z"),
);
assert.deepEqual(result.months.map(m => m.status), ["summary", "partial", "divergent", "matching", "no-summary", "current-empty"]);
assert.equal(result.months[2].total, 2);
assert.equal(result.months[2].published, 1);
assert.equal(result.months[2].unnumbered, 1);
assert.equal(result.months.at(-1)?.current, true);
assert.equal(result.assigned, 5);
assert.equal(result.sequenceUpperBound, 4535);
assert.equal(result.unnumbered, 1);
assert.equal(result.missingNumbers, 4530);
assert.deepEqual(result.missingRanges, [{ from: 5, to: 4534 }]);
assert.equal(result.nextSignal, 4536);
assert.equal(result.invalidMonths, 1);
const asOf = getHistoryCoverage([], [], new Date("2026-12-29T12:00:00Z"));
assert.equal(asOf.months.length, 101);
assert.equal(asOf.months[0].label, "Agosto/2018");
assert.equal(asOf.months.at(-1)?.label, "Dezembro/2026");
assert.equal(asOf.nextSignal, 4532);
assert.deepEqual(asOf.missingRanges, [{ from: 1, to: 4531 }]);
assert.equal(getHistoryCoverage([], [], new Date("2027-01-01T01:00:00Z")).months.at(-1)?.label, "Dezembro/2026");
const categories = getHistoryCoverage(
  [op("Agosto/2018", 1), op("Agosto/2018", 2, false), op("Setembro/2018", null), op("Novembro/2018", 4533)],
  [report(7, 1), report(8, 1), report(10, 1)],
  new Date("2018-12-01T12:00:00Z"),
);
assert.deepEqual(categories.months.map(m => m.status), ["private", "unnumbered", "empty", "matching", "current-empty"]);
assert.equal(categories.sequenceUpperBound, 4533);
assert.equal(categories.assigned, 3);
assert.deepEqual(categories.missingRanges, [{ from: 3, to: 4532 }]);
assert.equal(categories.nextSignal, 4534);
console.log("elite history coverage: OK");
