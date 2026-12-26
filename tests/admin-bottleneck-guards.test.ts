import assert from "node:assert/strict";
import { test } from "node:test";
import { parseArticleReportDays } from "../src/publisher/articles/report-filters";
import { installVisibleRefresh } from "../src/analytics/admin/visibleRefresh";
import { canManageCareers } from "../src/careers/logic";

test("report dates only accept the three supported windows", () => {
  assert.equal(parseArticleReportDays("7"), 7);
  assert.equal(parseArticleReportDays("30"), 30);
  assert.equal(parseArticleReportDays("90"), 90);
  for (const invalid of ["abc", "-1", "Infinity", "100000000", "1e309", "0", "7.1", " 7", undefined, ["7","90"]]) {
    assert.equal(parseArticleReportDays(invalid), 30);
  }
});

test("career role bootstrap distinguishes verified empty from unavailable", () => {
  assert.equal(canManageCareers("editor", "u", []), true);
  assert.equal(canManageCareers("editor", "u", null), false);
  assert.equal(canManageCareers("editor", "u", ["other"]), false);
  assert.equal(canManageCareers("editor", "u", ["u"]), true);
  assert.equal(canManageCareers("admin", "u", null), true);
});

test("dashboard refresh timer runs only while visible and cleans up", () => {
  let visibility: DocumentVisibilityState = "hidden";
  const handlers = new Set<() => void>();
  const callbacks = new Map<number, () => void>();
  let sequence = 0, refreshes = 0;
  const doc = {
    get visibilityState() { return visibility; },
    addEventListener(_type: string, cb: () => void) { handlers.add(cb); },
    removeEventListener(_type: string, cb: () => void) { handlers.delete(cb); },
  } as unknown as Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
  const timers = {
    setInterval(callback: () => void, ms: number) { assert.equal(ms, 90000); callbacks.set(++sequence, callback); return sequence; },
    clearInterval(id: number) { callbacks.delete(id); },
  } as unknown as Pick<Window, "setInterval" | "clearInterval">;
  const dispose = installVisibleRefresh(doc, timers, () => ++refreshes, 90000);
  const setVisibility = (value: DocumentVisibilityState) => {
    visibility = value;
    handlers.forEach(fn => fn());
  };
  assert.equal(callbacks.size, 0);
  setVisibility("visible");
  assert.equal(callbacks.size, 1);
  callbacks.forEach(fn => fn());
  assert.equal(refreshes, 1);
  setVisibility("visible");
  assert.equal(callbacks.size, 1);
  const oldCallback = callbacks.values().next().value!;
  setVisibility("hidden");
  assert.equal(callbacks.size, 0);
  oldCallback();
  assert.equal(refreshes, 1);
  setVisibility("visible");
  assert.equal(callbacks.size, 1);
  dispose();
  assert.equal(callbacks.size, 0);
  assert.equal(handlers.size, 0);
});
