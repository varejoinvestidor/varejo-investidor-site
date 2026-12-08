import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import rows from "./elitePublicArchiveRows.json";
import { loadVerifiedEliteArchive } from "./elitePublicArchive";
import { composeMonthReportPage, listHistoricoStaticSlugs } from "./loadMonthReportPage";
import { parseReportMonth } from "./reportMonth";
import { buildMonthScopedTrend } from "./monthReportTrend";
import type { EliteOperationRow } from "./types";
import { eliteHistoryPayload, publishEliteSnapshot } from "./publicEliteSnapshot";

const archive = loadVerifiedEliteArchive();
const checkout = process.cwd();
const sheetsRoot = join(checkout, "src", "data", "eliteXlsx");
const migrationsRoot = join(checkout, "supabase", "migrations");
const migrations = readdirSync(migrationsRoot);
const curated = new Set(["2018/7", "2018/8", "2022/8"]);
const pad = (n: number) => String(n).padStart(2, "0");
const sqlOperation = /^\s*\('([^']+)', '(Compra|Venda)', 'closed', -?\d+, '([+-]?[0-9.]+) pips', '([^']+)', '(\d{4}-\d{2}-\d{2})', 'Finalizado', \d+, true, '(?:take|stop|manual)', 'elite', (\d+),/gm;

type SourceTrade = { signal: number; tradedOn: string; asset: string; direction: "Compra" | "Venda"; pips: number; statusLabel: string; outcomeLabel: string };
type SourceMonth = { meta: { year: number; monthIndex: number; reportMonth: string }; trades: SourceTrade[] };

function verifiedDay(date: string, year: number, monthIndex: number): number | null {
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(d.getTime())
    && d.toISOString().slice(0, 10) === date
    && d.getUTCFullYear() === year && d.getUTCMonth() === monthIndex ? d.getUTCDate() : null;
}

test("archive projection exactly reproduces finalized public records from checked-in sheets and import migrations", () => {
  const expected: [number, number, [number, number | null, string, "C" | "V", number][]][] = [];
  let excludedCancelled = 0;
  let checked = 0;
  let contradictory = 0;
  let outcomeMissing = 0;
  for (const yearPath of readdirSync(sheetsRoot).filter((folder) => /^\d{4}$/.test(folder))) {
    for (const file of readdirSync(join(sheetsRoot, yearPath)).filter((name) => /^\d+-.*\.json$/.test(name))) {
      const sheet = JSON.parse(readFileSync(join(sheetsRoot, yearPath, file), "utf8")) as SourceMonth;
      const { year, monthIndex, reportMonth } = sheet.meta;
      const prefix = `20260401${year}${pad(monthIndex + 1)}_elite_`;
      const migration = migrations.find((name) => name.startsWith(prefix));
      assert.ok(migration, reportMonth);
      const sql = readFileSync(join(migrationsRoot, migration), "utf8");
      const publicSql = new Set([...sql.matchAll(sqlOperation)].map(([, asset, dir, pips, month, date, signal]) =>
        JSON.stringify([Number(signal), date, asset, dir, Number(pips), month])));
      const packed: [number, number | null, string, "C" | "V", number][] = [];
      for (const t of sheet.trades) {
        if (t.statusLabel.trim().toLowerCase() !== "finalizado") {
          assert.equal(t.statusLabel.trim().toLowerCase(), "cancelado");
          excludedCancelled++;
          continue;
        }
        assert.ok(publicSql.has(JSON.stringify([t.signal, t.tradedOn, t.asset, t.direction, t.pips, reportMonth])), reportMonth);
        checked++;
        const outcome = t.outcomeLabel.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        if ((outcome === "vitoria" && t.pips < 0) || (outcome === "derrota" && t.pips > 0)) {
          assert.equal(curated.has(`${year}/${monthIndex}`), false);
          contradictory++;
          continue;
        }
        if (!outcome && t.pips !== 0) {
          assert.equal(curated.has(`${year}/${monthIndex}`), false);
          outcomeMissing++;
          continue;
        }
        packed.push([t.signal, verifiedDay(t.tradedOn, year, monthIndex), t.asset, t.direction === "Compra" ? "C" : "V", t.pips]);
      }
      if (packed.length && !curated.has(`${year}/${monthIndex}`)) expected.push([year, monthIndex, packed]);
    }
  }
  expected.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  assert.equal(excludedCancelled, 16);
  assert.equal(checked, 2996);
  assert.equal(contradictory, 33);
  assert.equal(outcomeMissing, 9);
  assert.deepEqual(rows, expected);
});

test("archive restores 56 months with gaps, keeps curated totals, and hides all price levels", () => {
  assert.equal(archive.monthly.length, 56);
  assert.deepEqual(archive.monthly.map(({ year }) => year).filter((year) => year === 2020), [2020, 2020]);
  assert.deepEqual(archive.monthly.at(-1)?.year, 2024);
  assert.equal(archive.monthly.at(-1)?.monthIndex, 0);
  assert.deepEqual(
    archive.monthly.filter((m) => curated.has(`${m.year}/${m.monthIndex}`)).map((m) => [m.year, m.monthIndex, m.signals, m.pips]),
    [[2018, 7, 112, 3280], [2018, 8, 100, 3864], [2022, 8, 37, 596]],
  );
  assert.deepEqual(archive.stats, { totalSignals: 2946, totalPips: 63268, winRate: "69.6%", closedCount: 2946 });
  const keys = archive.completedOperations.flatMap((row) => row.signalNumber === null ? [] : [`${row.reportMonth}:${row.signalNumber}`]);
  assert.equal(keys.length, new Set(keys).size);
  assert.equal(archive.completedOperations.filter((row) => row.date === "—").length, 72);
  for (const op of archive.completedOperations) {
    assert.equal(op.status, "closed");
    assert.equal(op.entryPrice, null);
    assert.equal(op.takePrice, null);
    assert.equal(op.stopPrice, null);
    assert.equal(op.takePips, 0);
    assert.equal(op.stopPips, 0);
    if (op.date !== "—") {
      const month = parseReportMonth(op.reportMonth);
      assert.equal(op.date.slice(3), `${pad((month?.month_index ?? -1) + 1)}/${month?.year}`);
    }
  }
  const offline = eliteHistoryPayload(publishEliteSnapshot(undefined, archive, Date.now()));
  assert.deepEqual(offline.source, { state: "archive", confirmedAt: null });
  assert.equal("activeOperations" in offline, false);
});

test("archived month routes recover confirmed rows on demand without prebuilding every month", async () => {
  const input = { source: { state: "archive", confirmedAt: null } as const, snapshot: undefined, archive };
  const jan = composeMonthReportPage("janeiro-2023", input);
  assert.equal(jan?.source.state, "archive");
  assert.equal(jan?.summary?.signals, 38);
  assert.equal(jan?.summary?.totalPips, 251);
  assert.ok(jan?.operations.some((operation) => operation.traded_on === null));
  assert.ok(jan?.operations.every((operation) =>
    operation.entry_price === null && operation.take_price === null && operation.stop_price === null && operation.status === "closed"));
  const partial = composeMonthReportPage("marco-2019", input);
  assert.equal(partial?.source.state, "archive");
  assert.equal(partial?.operations.length, partial?.summary?.signals);
  assert.ok(partial && partial.operations.length > 0);
  const missing = composeMonthReportPage("janeiro-2026", input);
  assert.equal(missing?.source.state, "unavailable");
  assert.equal(missing?.summary, null);
  const slugs = await listHistoricoStaticSlugs();
  assert.ok(slugs.length < 10);
  assert.ok(slugs.every((slug) => /^\d{4}$/.test(slug)));
});

test("monthly trend never places unknown or out-of-month trades in an invented calendar week", () => {
  const prototype: EliteOperationRow = {
    id: "test", asset: "EUR/USD", direction: "Compra", status: "closed", result_pips: 10, result_label: "+10 pips",
    report_month: "Março/2020", signal_tier: "elite", traded_on: "2020-03-08", updated_label: "Finalizado",
    sort_order: 0, show_public: true, signal_number: 1, entry_price: null, take_price: null, stop_price: null, close_outcome: "manual",
  };
  const input = [
    prototype,
    { ...prototype, id: "unknown", signal_number: 2, traded_on: null, result_pips: 25, updated_at: "2020-03-15T12:00Z" },
    { ...prototype, id: "outside", signal_number: 3, traded_on: "2020-04-01", result_pips: -15 },
  ];
  const week = buildMonthScopedTrend(input, 2020, 2, "week");
  assert.deepEqual(week.map((point) => point.pipsDelta), [0, 10, 0, 0, 0]);
  const dailyCalendar = buildMonthScopedTrend(input, 2020, 2, "month");
  assert.equal(dailyCalendar[7].pipsDelta, 10);
  assert.equal(dailyCalendar.at(-1)?.cumulativePips, 10);
  assert.equal(buildMonthScopedTrend(input, 2020, 2, "day").length, 3);
});
