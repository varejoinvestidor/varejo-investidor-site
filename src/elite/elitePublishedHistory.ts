// Server-only, deploy-bundled copy of the site's confirmed public history.
// No market levels, IDs or active signals are persisted.
import { compactEliteHistory } from "./compactEliteHistory";
import published from "./elitePublishedHistory.json";
import { loadVerifiedEliteArchive } from "./elitePublicArchive";
import { mergeStableEliteHistory } from "./mergeStableEliteHistory";
import type { HubOperation } from "./mapToHub";

const numberPt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
export const baseEliteArchive = loadVerifiedEliteArchive();
const publishedClosed = published.completedOperations.map((row): HubOperation => ({
  ...row,
  direction: row.direction === "Venda" ? "Venda" : "Compra",
  status: "closed",
  result: `${row.pips >= 0 ? "+" : "-"}${numberPt.format(Math.abs(row.pips))} pips`,
  date: "—", updatedAt: "Finalizado",
  entryPrice: null, takePrice: null, stopPrice: null, takePips: 0, stopPips: 0, signalTier: "elite",
}));
export const embeddedEliteHistory = {
  ...mergeStableEliteHistory(baseEliteArchive, { monthly: published.monthly, completedOperations: publishedClosed }),
  archivedAt: published.confirmedAt,
};

/** The inline overview uses only summaries and counts, not thousands of trade rows. */
export function getBundledEliteDashboard() {
  return compactEliteHistory({ ...embeddedEliteHistory, source: { state: "archive", confirmedAt: null } });
}
