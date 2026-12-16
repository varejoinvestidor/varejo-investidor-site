import { aggregateStats } from "./mapToHub";
import type { EliteHistoryData } from "./publicEliteSnapshot";
import { parseReportMonth } from "./reportMonth";

export function mergeStableEliteHistory(archive: EliteHistoryData, live: EliteHistoryData): EliteHistoryData {
  const stableMonths = new Set(archive.monthly.map(({year,monthIndex})=>`${year}:${monthIndex}`));
  const additionalMonths = live.monthly.filter(({year,monthIndex})=>!stableMonths.has(`${year}:${monthIndex}`));
  const additionalOperations = live.completedOperations.filter(op=>{
    const month = parseReportMonth(op.reportMonth);
    return op.status==="closed" && (!month || !stableMonths.has(`${month.year}:${month.month_index}`));
  });
  if (!additionalMonths.length && !additionalOperations.length) return archive;
  const monthly = [...archive.monthly,...additionalMonths].sort((a,b)=>a.year-b.year || a.monthIndex-b.monthIndex);
  const completedOperations = [...archive.completedOperations,...additionalOperations];
  const stats = aggregateStats(completedOperations,monthly);
  return { monthly,completedOperations,stats:{...stats,totalPips:Math.round(stats.totalPips*10)/10} };
}
