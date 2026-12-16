import { parseYouTubeVideoId, youtubeEmbedSrc, youtubePosterUrl } from "../editor/youtubeEmbed";

export type PortalVideo = {
  id: string;
  language: string;
  format: "horizontal" | "vertical";
  platform: string;
  source_url: string;
  embed_url: string | null;
  title: string;
  description: string;
  thumbnail_url: string | null;
  category: string | null;
  duration_label: string | null;
  published_on: string | null;
};

export type ResolvedPlayback =
  | { mode: "embed"; src: string; poster: string | null; platform: string }
  | { mode: "file"; src: string; poster: string | null }
  | { mode: "external"; href: string; poster: string | null; platform: string };

function vimeoId(raw: string) {
  try {
    const url = new URL(raw);
    if (!url.hostname.includes("vimeo.com")) return null;
    const id = url.pathname.split("/").filter(Boolean).pop();
    return id && /^\d+$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function resolvePlayback(video: PortalVideo): ResolvedPlayback {
  const poster = video.thumbnail_url || null;
  const source = video.source_url.trim();
  const youtube = parseYouTubeVideoId(source) || (video.embed_url ? parseYouTubeVideoId(video.embed_url) : null);
  if (youtube) {
    return {
      mode: "embed",
      src: youtubeEmbedSrc(youtube, { autoplay: true, mute: false }),
      poster: poster || youtubePosterUrl(youtube),
      platform: "YouTube",
    };
  }
  const vimeo = vimeoId(source);
  if (vimeo) {
    return { mode: "embed", src: `https://player.vimeo.com/video/${vimeo}?autoplay=1`, poster, platform: "Vimeo" };
  }
  if (video.embed_url && /^https:\/\/(www\.)?(youtube-nocookie\.com|player\.vimeo\.com)\//.test(video.embed_url)) {
    return { mode: "embed", src: video.embed_url, poster, platform: video.platform || "Embed" };
  }
  if (/^https:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(source)) {
    return { mode: "file", src: source, poster };
  }
  return { mode: "external", href: source, poster, platform: video.platform || "Externo" };
}

export function videoObjectJsonLd(video: PortalVideo, pageUrl: string) {
  const playback = resolvePlayback(video);
  if (playback.mode === "external") return null;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description || video.title,
    thumbnailUrl: playback.poster ? [playback.poster] : undefined,
    uploadDate: video.published_on || undefined,
    embedUrl: playback.mode === "embed" ? playback.src : undefined,
    contentUrl: playback.mode === "file" ? playback.src : video.source_url,
    url: pageUrl,
  };
}
