import { normalizedEliteReports } from "../data/eliteReports";
import { getEmbeddedEliteArchive, loadEliteMonthSource } from "./loadPublicEliteHub";
import type { HubMonthlyReport, HubOperation } from "./mapToHub";
import { monthSlug, parseMonthSlug, parseReportMonth, formatReportMonth } from "./reportMonth";
import { summarizeMonthOperations } from "./monthReportSummaries";
import type { EliteSourceStatus } from "./publicEliteSnapshot";
import { resolveOperationPips } from "./resolveOperationPips";
import { parseEliteSignalTier } from "./signalTier";
import type { EliteMonthlyReportRow, EliteOperationRow } from "./types";

export type MonthReportPageData = {
  slug: string;
  monthLabel: string;
  monthIndex: number;
  year: number;
  statusLabel: string | null;
  source: EliteSourceStatus;
  operations: EliteOperationRow[];
  summary: ReturnType<typeof summarizeMonthOperations> | null;
};

function archiveMonthRow(row: HubMonthlyReport): EliteMonthlyReportRow {
  return {
    id: `archive-${row.year}-${row.monthIndex}`, year: row.year, month_index: row.monthIndex, month_label: row.month,
    signals: row.signals, pips: row.pips, result_label: row.result, status_label: row.status, assets: row.assets,
  };
}

function archiveOperationRow(op: HubOperation, index: number): EliteOperationRow {
  const date = op.date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return {
    id: `archive-${index}`, asset: op.asset, direction: op.direction, status: "closed", signal_tier: op.signalTier,
    result_pips: op.pips, result_label: op.result, report_month: op.reportMonth,
    traded_on: date ? `${date[3]}-${date[2]}-${date[1]}` : null,
    updated_label: op.updatedAt, sort_order: index, show_public: true, signal_number: op.signalNumber,
    entry_price: op.entryPrice, take_price: op.takePrice, stop_price: op.stopPrice, close_outcome: "manual",
  };
}

/** Preserve resolved pips while removing reserved levels and internal DB row details from serialization. */
function publicClosedRow(row: EliteOperationRow, index: number): EliteOperationRow {
  const tier = parseEliteSignalTier(row.signal_tier);
  const { pips, label } = resolveOperationPips(row);
  return {
    id: String(index), asset: row.asset, direction: row.direction, status: "closed", signal_tier: tier,
    result_pips: pips, result_label: label, report_month: row.report_month, traded_on: row.traded_on,
    updated_label: row.updated_label, sort_order: index, show_public: true, signal_number: row.signal_number,
    entry_price: row.entry_price, take_price: tier === "free" ? row.take_price : null,
    stop_price: tier === "free" ? row.stop_price : null, close_outcome: "manual", updated_at: row.updated_at,
  };
}

export function composeMonthReportPage(
  slug: string,
  { source, snapshot, archive }: Awaited<ReturnType<typeof loadEliteMonthSource>>,
): MonthReportPageData | null {
  const parsed = parseMonthSlug(slug);
  if (!parsed) return null;

  const reportMonth = formatReportMonth(parsed.month_label, parsed.year);
  const base = {
    slug: monthSlug(parsed.month_label, parsed.year), monthLabel: parsed.month_label,
    monthIndex: parsed.month_index, year: parsed.year,
  };
  const archiveMonth = archive.monthly.find((m) => m.year === parsed.year && m.monthIndex === parsed.month_index);
  const remoteMonth = snapshot?.rawMonthRows.find((m) => m.year === parsed.year && m.month_index === parsed.month_index);
  const remoteRows = snapshot?.rawOperationRows.flatMap(o => {
    const month = parseReportMonth(o.report_month);
    return o.show_public && month?.year === parsed.year && month.month_index === parsed.month_index &&
      (source.state === "current" || o.status === "closed") ? [{ ...o, report_month: reportMonth }] : [];
  }) ?? [];

  const useArchive = Boolean(archiveMonth && !remoteMonth && !remoteRows.length);
  const monthly = useArchive && archiveMonth ? archiveMonthRow(archiveMonth) : remoteMonth ?? null;
  const rows = useArchive
    ? archive.completedOperations.filter((op) => op.reportMonth === reportMonth).map(archiveOperationRow)
    : remoteRows;
  if (!monthly && !rows.length) {
    if (source.state === "current") return null;
    return {
      ...base, statusLabel: null, summary: null, operations: [],
      source: source.confirmedAt ? source : { state: "unavailable", confirmedAt: null },
    };
  }

  // No open operation rows belong in the public historical month view.
  // A stale snapshot can retain confirmed totals, but never displays current active counts.
  const summary = summarizeMonthOperations(reportMonth, rows, monthly);
  const operations = rows.filter((o) => o.status === "closed").map(publicClosedRow);
  return {
    ...base,
    statusLabel: monthly?.status_label ?? (source.state === "current" && summary.active > 0 ? "Em andamento" : null),
    source: useArchive ? { state: "archive", confirmedAt: null } : source,
    operations,
    summary,
  };
}

export async function loadMonthReportPage(slug: string): Promise<MonthReportPageData | null> {
  const month = parseMonthSlug(slug);
  if (!month) return null;
  const archive = getEmbeddedEliteArchive();
  if (archive.monthly.some(report=>report.year===month.year && report.monthIndex===month.month_index)) {
    return composeMonthReportPage(slug,{source:{state:"archive",confirmedAt:null},snapshot:undefined,archive});
  }
  return composeMonthReportPage(slug, await loadEliteMonthSource());
}

export function isAnnualHistoricoSlug(slug: string): boolean {
  return /^\d{4}$/.test(slug);
}

/** Monthly history resolves on demand; do not prebuild every archived month or query Supabase here. */
export async function listHistoricoStaticSlugs(): Promise<string[]> {
  return normalizedEliteReports.map((report) => report.year);
}
