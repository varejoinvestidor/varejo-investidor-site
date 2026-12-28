import { unstable_cache } from "next/cache";
import { packPublicEliteCache, unpackPublicEliteCache } from "./publicEliteCacheCodec";
import { aggregateStats, mapMonthly, mapOperations } from "./mapToHub";
import { mergeStaticEliteMonthsIntoHub } from "./mergeStaticEliteMonths";
import { baseEliteArchive, embeddedEliteHistory } from "./elitePublishedHistory";
import { mergeStableEliteHistory } from "./mergeStableEliteHistory";
import {
  ELITE_SOURCE_REFRESH_SECONDS,
  ELITE_PUBLIC_CACHE_TAG,
  publishEliteSnapshot,
  prepareEliteArchiveRow,
  protectElitePublicOperation,
  type ConfirmedEliteSnapshot,
  eliteSourceAt,
} from "./publicEliteSnapshot";
import { fetchPublicEliteData } from "./queries";
import { reconcileMonthlyFromOperations } from "./reconcileMonthly";
import { buildPeriodDailyTrend, computeTraderPerformance } from "./traderPerformance";
import type { EliteMonthlyReportRow, EliteOperationRow } from "./types";

const archive = baseEliteArchive;
export function getEmbeddedEliteArchive() { return archive; }

type ServerSnapshot = ConfirmedEliteSnapshot & { rawMonthRows: EliteMonthlyReportRow[]; rawOperationRows: EliteOperationRow[] };

async function readPublicEliteHub(): Promise<ServerSnapshot> {
  const [remote, latestOfficialSignalNumber] = await Promise.all([
    fetchPublicEliteData({ sourceRead: true }),
    import("./latestOfficialSignalNumber.server").then((module) => module.readLatestOfficialSignalNumber()),
  ]);
  // A failed revalidation must reject. A successful empty/error placeholder
  // would overwrite the last good Data Cache value.
  if (!remote || (!remote.monthly.length && !remote.operations.length)) throw new Error("Elite public source unavailable");

  const confirmedAt = new Date().toISOString();
  const { active, closed } = mapOperations(remote.operations);
  const rawMonthRows = reconcileMonthlyFromOperations(remote.monthly, remote.operations);
  const monthly = mapMonthly(rawMonthRows);
  const merged = mergeStaticEliteMonthsIntoHub({ monthly, completedOperations: closed });

  return {
    confirmedAt,
    latestOfficialSignalNumber,
    rawMonthRows,
    rawOperationRows: remote.operations.map(prepareEliteArchiveRow),
    monthly: merged.monthly,
    activeOperations: active.map(protectElitePublicOperation),
    completedOperations: merged.completedOperations.map(protectElitePublicOperation),
    stats: aggregateStats(merged.completedOperations, merged.monthly),
    traderPerformance: computeTraderPerformance(remote.operations),
    trend: {
      week: buildPeriodDailyTrend(remote.operations, "week"),
      month: buildPeriodDailyTrend(remote.operations, "month"),
    },
  };
}

/** Reuse one upstream fetch across routes and locales, with SWR on the data only. */
const readCachedEliteHub = unstable_cache(async () => packPublicEliteCache(await readPublicEliteHub()), ["elite-public-hub-snapshot-v5-preserve-summaries"], {
  revalidate: ELITE_SOURCE_REFRESH_SECONDS,
  tags: [ELITE_PUBLIC_CACHE_TAG],
});

async function readEliteSourceSnapshot() {
  let snapshot: ServerSnapshot | undefined;
  try {
    snapshot = unpackPublicEliteCache<ServerSnapshot>(await readCachedEliteHub());
  } catch {
    // A cold cache during an outage has no remotely confirmed data to show.
  }
  return { snapshot, archive, now: Date.now() };
}

export async function loadPublicEliteHub() {
  const { snapshot, archive, now } = await readEliteSourceSnapshot();
  const publicView = publishEliteSnapshot(snapshot, embeddedEliteHistory, now);
  if (publicView.source.state === "archive" || publicView.source.state === "unavailable") return publicView;
  // Merge only after unpacking live data; the fixed archive never enters the live cache.
  return { ...publicView, ...mergeStableEliteHistory(archive, publicView) };
}

/** Server-side monthly report input; raw rows are never sent to the browser. */
export async function loadEliteMonthSource() {
  const { snapshot, archive, now } = await readEliteSourceSnapshot();
  const source = eliteSourceAt(snapshot?.confirmedAt ?? null, now);
  return { source, snapshot: source.state === "archive" ? undefined : snapshot, archive: source.state === "archive" ? embeddedEliteHistory : archive };
}

