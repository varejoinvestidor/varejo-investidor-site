export type PublisherDashboardCounts = {
  published: number;
  draft: number;
  review: number;
  scheduled: number;
  views: number;
};

const keys = ["published", "draft", "review", "scheduled", "views"] as const;
const emptyCounts = (): PublisherDashboardCounts => ({ published: 0, draft: 0, review: 0, scheduled: 0, views: 0 });
function readCount(value: unknown): number | null {
  if (typeof value !== "number" && !(typeof value === "string" && /^\d+$/.test(value))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
}

/** Do not convert unavailable or invalid counts into an invented zero. */
export function parseDashboardCounts(data: unknown): PublisherDashboardCounts | null {
  if (!Array.isArray(data) || data.length !== 1 || !data[0] || typeof data[0] !== "object") return null;
  const counts = emptyCounts();
  for (const key of keys) {
    const value = readCount(data[0][key]);
    if (value === null) return null;
    counts[key] = value;
  }
  return counts;
}

export type DashboardRow = { id: string; status: string; view_count: unknown };
/** RLS-aware fallback for legacy schemas. Continue until an empty page, not a presumed API row cap. */
export async function aggregateDashboardPages(
  fetchPage: (after: string | null, limit: number) => Promise<DashboardRow[]>,
  limit = 400,
): Promise<PublisherDashboardCounts | null> {
  const counts = emptyCounts();
  let after: string | null = null;
  try {
    while (true) {
      const page = await fetchPage(after, limit);
      if (!Array.isArray(page) || page.length > limit) return null;
      if (!page.length) return counts;
      for (const row of page) {
        // UUIDs are ordered deterministically by Postgres and this detects repeats/no cursor progress.
        if (!row.id || (after !== null && row.id <= after)) return null;
        after = row.id;
        const views = readCount(row.view_count);
        if (views === null || !Number.isSafeInteger(counts.views + views)) return null;
        counts.views += views;
        if (row.status === "published" || row.status === "draft" || row.status === "review" || row.status === "scheduled") counts[row.status]++;
      }
    }
  } catch {
    return null;
  }
}
