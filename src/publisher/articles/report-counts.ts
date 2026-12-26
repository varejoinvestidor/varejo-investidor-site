export const MEDIA_REPORT_KINDS = ["banner_impression", "banner_click", "play_click", "video_impression"] as const;
export type MediaReportKind = (typeof MEDIA_REPORT_KINDS)[number];
export type MediaReportCounts = Record<MediaReportKind, number | null>;

const emptyMediaCounts = (): MediaReportCounts => ({ banner_impression: null, banner_click: null, play_click: null, video_impression: null });
export function unavailableMediaCounts(): MediaReportCounts { return emptyMediaCounts(); }

export function parseMediaReportCounts(data: unknown): MediaReportCounts {
  const counts = emptyMediaCounts();
  if (!Array.isArray(data) || data.length !== 1 || !data[0] || typeof data[0] !== "object") return counts;
  for (const kind of MEDIA_REPORT_KINDS) {
    const raw = data[0][kind];
    if (typeof raw !== "number" && !(typeof raw === "string" && /^\d+$/.test(raw))) continue;
    const number = Number(raw);
    if (Number.isSafeInteger(number) && number >= 0) counts[kind] = number;
  }
  return counts;
}

/** Exact server-side counts. Failed or absent counts remain N/D, never a partial sample or zero. */
export async function readMediaReportCounts(
  count: (kind: MediaReportKind) => PromiseLike<{ count: number | null; error: unknown }>,
): Promise<MediaReportCounts> {
  const pairs = await Promise.all(MEDIA_REPORT_KINDS.map(async (kind) => {
    try {
      const result = await count(kind);
      const value = result.count;
      return [kind, !result.error && typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null] as const;
    } catch {
      return [kind, null] as const;
    }
  }));
  return Object.fromEntries(pairs) as MediaReportCounts;
}

export function mediaBannerCtr(counts: MediaReportCounts): string {
  const impressions = counts.banner_impression;
  const clicks = counts.banner_click;
  if (impressions === null || clicks === null) return "N/D";
  return impressions === 0 ? "sem base" : `${((clicks / impressions) * 100).toFixed(1)}%`;
}
