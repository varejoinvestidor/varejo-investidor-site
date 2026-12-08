// Server-side historical archive. Never import this module into a client component.
// The committed tuple file is a projection of year-specific data/eliteXlsx sheets
// cross-checked against the matching 20260401* public, closed Elite import migrations.
// It omits cancellations, contradictory or missing outcome labels for nonzero results,
// price levels, database identifiers, synthetic rows and the
// three months with existing curated replacements. See elitePublicArchive.test.ts.
import archiveRows from "./elitePublicArchiveRows.json";
import { august2018Trades } from "../data/eliteAugust2018";
import { september2018Trades } from "../data/eliteSeptember2018";
import { aggregateStats, type HubMonthlyReport, type HubOperation } from "./mapToHub";
import { mergeStaticEliteMonthsIntoHub } from "./mergeStaticEliteMonths";
import { formatReportMonth, monthLabelFromIndex } from "./reportMonth";
import type { EliteHistoryData } from "./publicEliteSnapshot";

type PublicArchiveTrade = [signal: number, day: number | null, asset: string, direction: "C" | "V", pips: number];
type PublicArchiveMonth = [year: number, monthIndex: number, trades: PublicArchiveTrade[]];

const numberPt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const roundPips = (value: number) => Math.round(value * 10) / 10;
const signedPips = (value: number) => `${value >= 0 ? "+" : "-"}${numberPt.format(Math.abs(value))} pips`;
const twoDigits = (value: number) => String(value).padStart(2, "0");
const curatedExactPips = new Map<string, Map<number, number>>([
  ["Agosto/2018", new Map(august2018Trades.map((trade) => [trade.signal, trade.pips]))],
  ["Setembro/2018", new Map(september2018Trades.map((trade) => [trade.signal, trade.pips]))],
]);

function publicOperation(op: HubOperation): HubOperation {
  return { ...op, entryPrice: null, takePrice: null, stopPrice: null, takePips: 0, stopPips: 0 };
}

export function loadVerifiedEliteArchive(): EliteHistoryData {
  const monthly: HubMonthlyReport[] = [];
  const completedOperations: HubOperation[] = [];
  for (const [year, monthIndex, trades] of archiveRows as PublicArchiveMonth[]) {
    const month = monthLabelFromIndex(monthIndex);
    const reportMonth = formatReportMonth(month, year);
    let pips = 0;
    const assets = new Set<string>();
    for (const [signal, day, asset, direction, result] of trades) {
      pips += result;
      assets.add(asset);
      completedOperations.push({
        asset,
        direction: direction === "C" ? "Compra" : "Venda",
        status: "closed",
        result: signedPips(result),
        pips: result,
        // Out-of-month or invalid dates stay unknown; the independently confirmed
        // report month remains available for aggregate and history grouping.
        date: day === null ? "—" : `${twoDigits(day)}/${twoDigits(monthIndex + 1)}/${year}`,
        updatedAt: "Finalizado",
        reportMonth,
        signalNumber: signal,
        entryPrice: null, takePrice: null, stopPrice: null, takePips: 0, stopPips: 0,
        signalTier: "elite",
      });
    }
    monthly.push({ year, monthIndex, month, signals: trades.length, pips: roundPips(pips), result: signedPips(roundPips(pips)), status: "Finalizado", assets: [...assets] });
  }
  const merged = mergeStaticEliteMonthsIntoHub({ monthly, completedOperations });
  // Existing curated month-level published results retain priority. For statistics,
  // use the original pips displayed by those records rather than the DB integer
  // rounded per row in the historical adapters.
  const safeClosed = merged.completedOperations.filter((op) => op.status === "closed").map((op) => {
    const pips = op.signalNumber === null
      ? op.pips
      : curatedExactPips.get(op.reportMonth)?.get(op.signalNumber) ?? op.pips;
    return publicOperation({
      ...op,
      pips,
      result: signedPips(pips),
      updatedAt: "Finalizado",
    });
  });
  const stats = aggregateStats(safeClosed, merged.monthly);
  return { monthly: merged.monthly, completedOperations: safeClosed, stats: { ...stats, totalPips: roundPips(stats.totalPips) } };
}
