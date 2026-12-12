import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReportWindows, compareReportValue, reportGrain, reportSeriesCsv } from "./reportModel";

test("compares the same elapsed time, including a partial day", () => {
  const now = new Date("2026-12-11T14:20:00Z");
  for (const period of ["today", "7d", "30d", "90d"]) {
    const r = buildReportWindows(period, now);
    assert.equal(r.currentThrough.toISOString(), now.toISOString());
    assert.equal(+r.currentThrough - +r.range.from, +r.previousThrough - +r.previousFrom);
    assert.equal(+r.previousFrom + (+r.range.to - +r.range.from), +r.range.from);
  }
  const today = buildReportWindows("today", now);
  assert.equal(today.previousThrough.toISOString(), "2026-12-10T14:20:00.000Z");
});

test("compares only valid baselines and normalizes grain", () => {
  assert.equal(compareReportValue(110, 100).text, "+10%");
  assert.equal(compareReportValue(80, 100).direction, "down");
  assert.equal(compareReportValue(10, 0).text, "Sem base anterior");
  assert.equal(compareReportValue(0, undefined).text, "Comparativo indisponível");
  assert.equal(reportGrain("month", "week"), "month");
  assert.equal(reportGrain("?", "week"), "week");
});

test("exports only safe aggregate cells", () => {
  const csv = reportSeriesCsv([
    { bucket: "2026-12-07", page_views: 702, clicks: 8, unique_sessions: 250 },
    { bucket: '=HYPERLINK("evil")', page_views: 1, clicks: 1, unique_sessions: 1 },
  ], "week");
  assert.equal(csv, "\uFEFFInício da semana;Visualizações;Cliques;Sessões registradas\r\n2026-12-07;702;8;250\r\n");
});
