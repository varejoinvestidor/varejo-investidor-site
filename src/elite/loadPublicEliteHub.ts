import { unstable_cache } from "next/cache";
import { aggregateStats, mapMonthly, mapOperations } from "./mapToHub";
import { mergeStaticEliteMonthsIntoHub } from "./mergeStaticEliteMonths";
import { fetchPublicEliteData } from "./queries";
import { reconcileMonthlyFromOperations } from "./reconcileMonthly";
import { computeTraderPerformance } from "./traderPerformance";

async function readPublicEliteHub() {
  const remote = await fetchPublicEliteData();
  if (!remote) return undefined;

  const { active, closed } = mapOperations(remote.operations);
  const monthly = mapMonthly(reconcileMonthlyFromOperations(remote.monthly, remote.operations));
  const merged = mergeStaticEliteMonthsIntoHub({ monthly, completedOperations: closed });

  return {
    monthly: merged.monthly,
    activeOperations: active,
    completedOperations: merged.completedOperations,
    stats: aggregateStats(merged.completedOperations, merged.monthly),
    traderPerformance: computeTraderPerformance(remote.operations),
    operations: remote.operations,
  };
}

/** Um cache só: todos os idiomas leem a mesma base e ela expira sozinha. */
export const loadPublicEliteHub = unstable_cache(readPublicEliteHub, ["elite-public-hub"], {
  revalidate: 60,
});
