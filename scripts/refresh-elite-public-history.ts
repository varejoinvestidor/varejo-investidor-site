// Read-only export from the production site's public history endpoint.
// npx tsx scripts/refresh-elite-public-history.ts [optional previously downloaded response.json]
import assert from "node:assert/strict";
import { readFile, rename, writeFile } from "node:fs/promises";
import { loadVerifiedEliteArchive } from "../src/elite/elitePublicArchive";
import { formatReportMonth, monthLabelFromIndex, parseReportMonth } from "../src/elite/reportMonth";
import type { ElitePublicData } from "../src/elite/publicEliteSnapshot";

async function main() {
  const offlineFile = process.argv[2];
  const response = offlineFile ? undefined : await fetch("https://www.varejoinvestidor.com/api/elite/history", {
    cache: "no-store", signal: AbortSignal.timeout(15_000),
  });
  const source: ElitePublicData = offlineFile ? JSON.parse(await readFile(offlineFile, "utf8")) :
    response?.ok ? await response.json() : null;
  const confirmedAt = source?.source?.confirmedAt;
  assert.ok(source && ["current", "snapshot"].includes(source.source.state) && confirmedAt,
    "The source did not return confirmed history; the saved copy was unchanged.");
  const age = Date.now() - Date.parse(confirmedAt);
  assert.ok(Number.isFinite(age) && age >= 0 && age < 24 * 3600 * 1000, "Source confirmation must be less than 24 hours old");
  const stable = new Set(loadVerifiedEliteArchive().monthly.map(m => `${m.year}:${m.monthIndex}`));
  const monthly = source.monthly.filter(m => !stable.has(`${m.year}:${m.monthIndex}`) && m.status === "Finalizado").map(m => {
    assert.ok(Number.isInteger(m.year) && m.year >= 2018 && Number.isInteger(m.monthIndex) && m.monthIndex >= 0 && m.monthIndex < 12);
    assert.ok(Number.isSafeInteger(m.signals) && m.signals >= 0 && Number.isFinite(m.pips));
    assert.ok(typeof m.result === "string" && /^[-+]?\d[\d.,]*\s*pips$/i.test(m.result));
    assert.ok(Array.isArray(m.assets) && m.assets.every(asset => typeof asset === "string" && /^[A-Z0-9/._-]{1,20}$/i.test(asset)));
    return { year: m.year, month: monthLabelFromIndex(m.monthIndex), monthIndex: m.monthIndex,
      signals: m.signals, result: m.result, pips: m.pips, status: "Finalizado", assets: m.assets };
  });
  const months = new Set(monthly.map(m => formatReportMonth(m.month, m.year)));
  assert.ok(months.size && months.size === monthly.length, "No new finalized months or duplicate reports");
  const completedOperations = source.completedOperations.flatMap(o => {
    const month = parseReportMonth(o.reportMonth);
    if (!month || o.status !== "closed") return [];
    const reportMonth = formatReportMonth(month.month_label, month.year);
    if (!months.has(reportMonth)) return [];
    assert.ok(typeof o.asset === "string" && /^[A-Z0-9/._-]{1,20}$/i.test(o.asset));
    assert.ok(o.direction === "Compra" || o.direction === "Venda");
    assert.ok(o.signalNumber == null || Number.isSafeInteger(o.signalNumber) && o.signalNumber > 0);
    assert.ok(Number.isFinite(o.pips));
    return [{ asset: o.asset, direction: o.direction, reportMonth, signalNumber: o.signalNumber ?? null, pips: o.pips }];
  });
  for (const m of monthly) {
    const rows = completedOperations.filter(o => o.reportMonth === formatReportMonth(m.month, m.year));
    assert.ok(rows.length === m.signals && Math.abs(rows.reduce((sum, o) => sum + o.pips, 0) - m.pips) < 0.051,
      `Incomplete or unreconciled report: ${m.month}/${m.year}`);
  }
  const file = new URL("../src/elite/elitePublishedHistory.json", import.meta.url);
  try {
    const saved = JSON.parse(await readFile(file, "utf8")) as { confirmedAt: string };
    assert.ok(age <= Date.now() - Date.parse(saved.confirmedAt), "Refusing to replace a more recent saved copy");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const tmp = new URL(file.href + ".tmp");
  await writeFile(tmp, JSON.stringify({ confirmedAt, monthly, completedOperations }) + "\n");
  await rename(tmp, file);
  console.log(`Saved ${months.size} finalized monthly reports and ${completedOperations.length} public closed operations (confirmed ${confirmedAt}).`);
}
main().catch(error => { console.error(error instanceof Error ? error.message : "Export failed"); process.exitCode = 1; });
