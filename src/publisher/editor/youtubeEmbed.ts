import { CHART_NODE, INLINE_BANNER_NODE, validateChart, validateInlineBanner } from "../blocks/editorialBlocks";

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

export function parseYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_RE.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return YOUTUBE_ID_RE.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const v = url.searchParams.get("v");
      if (v && YOUTUBE_ID_RE.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      const embedIdx = parts.indexOf("embed");
      if (embedIdx >= 0 && parts[embedIdx + 1] && YOUTUBE_ID_RE.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
      const shortsIdx = parts.indexOf("shorts");
      if (shortsIdx >= 0 && parts[shortsIdx + 1] && YOUTUBE_ID_RE.test(parts[shortsIdx + 1])) {
        return parts[shortsIdx + 1];
      }
    }
  } catch {
    /* ignore */
  }
  return null;
}

export type YoutubeEmbedOptions = {
  autoplay?: boolean;
  /** Com autoplay, navegadores exigem mute=1 até gesto do usuário. */
  mute?: boolean;
};

export function youtubeEmbedSrc(videoId: string, options?: YoutubeEmbedOptions): string {
  const id = parseYouTubeVideoId(videoId);
  if (!id) return "";
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (options?.autoplay) {
    params.set("autoplay", "1");
    params.set("mute", options.mute === false ? "0" : "1");
  }
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function youtubePosterUrl(videoId: string, quality: "hq" | "max" = "hq"): string {
  const id = parseYouTubeVideoId(videoId);
  if (!id) return "";
  return quality === "max"
    ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
    : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

type TipTapNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
};

/** Valida os atributos dos blocos editoriais e evita URLs inválidas no save/publicação. */
export function sanitizeTipTapForSave(doc: Record<string, unknown>): Record<string, unknown> {
  const publisherBanners = doc.publisher_banners;
  const publisherVideos = doc.publisher_videos;
  const clone = JSON.parse(JSON.stringify(doc)) as TipTapNode;

  function walk(node: TipTapNode) {
    if (node.type === CHART_NODE || node.type === INLINE_BANNER_NODE) {
      const data = node.type === CHART_NODE ? validateChart(node.attrs?.data) : validateInlineBanner(node.attrs?.data);
      if (data) return { type: node.type, attrs: { data } };
      return { type: "paragraph" };
    }
    if (node.type === "youtube" && node.attrs) {
      const raw = String(node.attrs.src ?? "");
      const id = parseYouTubeVideoId(raw);
      if (id) {
        node.attrs = { src: youtubeEmbedSrc(id) };
      } else {
        node.type = "paragraph";
        node.attrs = undefined;
        node.content = [{ type: "text", text: raw ? `Vídeo: ${raw}` : "Vídeo (URL inválida)" }];
      }
    }
    if (node.content) node.content = node.content.map(walk);
    return node;
  }

  const out = walk(clone) as Record<string, unknown>;
  if (publisherBanners !== undefined) out.publisher_banners = publisherBanners;
  if (publisherVideos !== undefined) out.publisher_videos = publisherVideos;
  return out;
}
