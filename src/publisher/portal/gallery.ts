import { parseYouTubeVideoId } from "../editor/youtubeEmbed";
import type { PortalVideo } from "./playback";
export type GalleryCandidate = PortalVideo & { status?: string; pinned?: boolean; show_in_gallery?: boolean; starts_at?: string | null; ends_at?: string | null };

function inWindow(row: GalleryCandidate, now: number) {
  const valid = (value: string | undefined | null, test: (clock: number) => boolean) =>
    value == null || (Number.isFinite(Date.parse(value)) && test(Date.parse(value)));
  return valid(row.starts_at, (clock) => clock <= now) && valid(row.ends_at, (clock) => now < clock);
}

export function galleryVideos(rows: readonly GalleryCandidate[], pins: readonly PortalVideo[], language: string, now: number) {
  const keys = new Set(pins.map((video) => parseYouTubeVideoId(video.source_url) ?? parseYouTubeVideoId(video.embed_url ?? "")));
  const ids = new Set(pins.map(({ id }) => id));
  const count = { horizontal: 0, vertical: 0 };
  return rows.filter((row) => {
    if (row.language !== language || row.status !== "published" || row.pinned !== false ||
        row.show_in_gallery !== true || row.platform !== "youtube" || !inWindow(row, now) ||
        (row.format !== "horizontal" && row.format !== "vertical")) return false;
    if (count[row.format] >= 4 || ids.has(row.id)) return false;
    const key = row.source_url.startsWith("https://") ? parseYouTubeVideoId(row.source_url) : null;
    if (!key || keys.has(key)) return false;
    keys.add(key);
    ids.add(row.id);
    count[row.format] += 1;
    return true;
  }).map((row): PortalVideo => ({
    id: row.id, language: row.language, format: row.format, platform: row.platform, source_url: row.source_url,
    title: row.title, description: row.description, category: row.category, duration_label: row.duration_label,
    published_on: row.published_on,
    // Do not use an arbitrary override embed or poster for this YouTube-only surface.
    embed_url: null,
    thumbnail_url: null,
  }));
}
