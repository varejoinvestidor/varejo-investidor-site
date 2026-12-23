import { parseYouTubeVideoId } from "../editor/youtubeEmbed";
import type { PortalVideo } from "./playback";

export const PORTAL_FEED_PAGE_SIZE = 9;
export const MAX_PIN_POSITION = PORTAL_FEED_PAGE_SIZE - 1;
export type FeedPositions = Record<PortalVideo["format"], number>;
export const DEFAULT_FEED_POSITIONS: Readonly<FeedPositions> = { horizontal: 2, vertical: 4 };

export type FeedPlaybackPolicy = { autoplay: boolean; externalPlayers: boolean };
export const DEFAULT_FEED_PLAYBACK_POLICY: Readonly<FeedPlaybackPolicy> = { autoplay: true, externalPlayers: true };
export function readFeedPlaybackPolicy(blocks: unknown): FeedPlaybackPolicy {
  const block = Array.isArray(blocks) ? blocks.find(item => item?.key === "videos") : null;
  const policy = block?.playback_policy;
  return { autoplay: policy?.autoplay !== false, externalPlayers: policy?.externalPlayers !== false };
}
export function parseFeedPlaybackPolicy(form: FormData): FeedPlaybackPolicy {
  return { autoplay: form.get("allow_autoplay") === "on", externalPlayers: form.get("allow_external_players") === "on" };
}

function validPosition(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_PIN_POSITION;
}
export function readFeedPositions(blocks: unknown): FeedPositions {
  const videoBlock = Array.isArray(blocks) ? blocks.find(block => block && typeof block === "object" && block.key === "videos") : null;
  const stored = videoBlock?.feed_positions;
  return {
    horizontal: validPosition(stored?.horizontal) ? stored.horizontal : DEFAULT_FEED_POSITIONS.horizontal,
    vertical: validPosition(stored?.vertical) ? stored.vertical : DEFAULT_FEED_POSITIONS.vertical,
  };
}
export function parseFeedPositions(form: FormData): FeedPositions {
  const horizontal = Number(form.get("pin_horizontal_after"));
  const vertical = Number(form.get("pin_vertical_after"));
  if (!validPosition(horizontal) || !validPosition(vertical)) throw new Error("Escolha uma posição de 1 a 8 artigos para cada formato.");
  return { horizontal, vertical };
}

type VideoEntry = { kind: "video"; video: PortalVideo; pinned: boolean };
type ArticleEntry<T> = { kind: "article"; article: T };
export type PortalFeedEntry<T> = VideoEntry | ArticleEntry<T>;

/** Positions are article counts, not CSS grid indices. Expanding a page never moves an existing item. */
export function buildPortalFeed<T>(args: {
  articles: readonly T[];
  visible: number;
  pins?: readonly PortalVideo[];
  gallery?: readonly PortalVideo[];
  language: string;
  positions?: FeedPositions;
}): PortalFeedEntry<T>[] {
  const { articles, language } = args;
  const positions = args.positions ?? DEFAULT_FEED_POSITIONS;
  const slots = new Map<number, VideoEntry[]>();
  const ids = new Set<string>();
  const media = new Set<string>();
  const usedFormats = new Set<PortalVideo["format"]>();
  const eligible = (video: PortalVideo) => video.language === language && (video.format === "horizontal" || video.format === "vertical");
  const add = (video: PortalVideo, position: number, pinned: boolean) => {
    if (!eligible(video) || ids.has(video.id)) return false;
    const key = parseYouTubeVideoId(video.source_url) ?? parseYouTubeVideoId(video.embed_url ?? "") ?? video.source_url;
    if (media.has(key)) return false;
    ids.add(video.id);
    media.add(key);
    const index = Math.min(articles.length, position);
    const entry: VideoEntry = { kind: "video", video, pinned };
    slots.set(index, [...(slots.get(index) ?? []), entry]);
    return true;
  };
  let lastPin = 0;
  for (const format of ["horizontal", "vertical"] as const) {
    for (const video of args.pins ?? []) {
      if (video.format !== format || usedFormats.has(format)) continue;
      if (add(video, positions[format], true)) {
        usedFormats.add(format);
        lastPin = Math.max(lastPin, positions[format]);
      }
    }
  }
  // The gallery has already been editorially authorized and validated on the server.
  const longer = (args.gallery ?? []).filter(video => video.format === "horizontal");
  const shorter = (args.gallery ?? []).filter(video => video.format === "vertical");
  let next = lastPin ? lastPin + 3 : DEFAULT_FEED_POSITIONS.horizontal;
  for (let i = 0; i < Math.max(longer.length, shorter.length); i++) {
    for (const video of [longer[i], shorter[i]]) {
      if (video && add(video, next, false)) next += 3;
    }
  }
  const count = Math.min(articles.length, Math.max(0, args.visible));
  const entries: PortalFeedEntry<T>[] = [...(slots.get(0) ?? [])];
  for (let i = 0; i < count; i++) {
    entries.push({ kind: "article", article: articles[i] }, ...(slots.get(i + 1) ?? []));
  }
  return entries;
}
