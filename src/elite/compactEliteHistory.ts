import type { ElitePublicData } from "./publicEliteSnapshot";
import { buildCumulativePerformanceByYear } from "./yearlyHubAggregates";

export function compactEliteHistory(data: ElitePublicData): ElitePublicData & Required<Pick<ElitePublicData, "assetCounts" | "historyYearSeries">> {
  const assetCounts: Record<string, number> = Object.create(null);
  for (const [asset, n] of Object.entries(data.assetCounts ?? {})) assetCounts[asset] = n;
  for (const op of data.completedOperations) assetCounts[op.asset] = (assetCounts[op.asset] ?? 0) + 1;
  return {
    archivedAt: data.archivedAt,
    source: data.source,
    ...(data.source.state === "current" && data.latestOfficialSignalNumber !== undefined
      ? { latestOfficialSignalNumber: data.latestOfficialSignalNumber } : {}),
    stats: data.stats,
    monthly: data.monthly,
    assetCounts: { ...assetCounts },
    historyYearSeries: data.historyYearSeries ?? buildCumulativePerformanceByYear(data.completedOperations, data.monthly),
    completedOperations: [],
  };
}
