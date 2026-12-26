import { unstable_cache } from "next/cache";
import { optionalPublisherSourceFetch } from "../supabase/public";
import { whatsappChannels, siteLocaleToWhatsAppLocale } from "../../data/whatsappChannels";
import { createPublisherServiceClient } from "../supabase/service";
import { DEFAULT_PORTAL_BLOCKS, type PortalBlock } from "./copy";
import type { PortalVideo } from "./playback";
import { galleryVideos, type GalleryCandidate } from "./gallery";
import { readFeedPositions, DEFAULT_FEED_POSITIONS, readFeedPlaybackPolicy, DEFAULT_FEED_PLAYBACK_POLICY } from "./feed";

export type PortalBanner = {
  id: string;
  language: string;
  title: string;
  subtitle: string;
  extra: string;
  cta: string;
  href: string;
  image_desktop: string | null;
  image_mobile: string | null;
  background: string;
  open_new_tab: boolean;
  character_image?: string | null;
};

export function dedicatedLoboChannel(locale: string): string | null {
  const mapped = siteLocaleToWhatsAppLocale(locale);
  if (!mapped) return null;
  const row = whatsappChannels[mapped];
  const lobo = row?.lobo;
  const formiga = row?.formiga;
  if (!lobo || lobo === formiga) return null;
  return lobo;
}

export const PUBLISHER_PORTAL_TAG = "publisher-public-portal-surface";

function activeWindow(row: { starts_at?: string | null; ends_at?: string | null }, now = Date.now()) {
  if (row.starts_at && new Date(row.starts_at).getTime() > now) return false;
  if (row.ends_at && new Date(row.ends_at).getTime() < now) return false;
  return true;
}

type WindowedBanner = PortalBanner & { starts_at?: string | null; ends_at?: string | null; status?: string };
type WindowedVideo = PortalVideo & { starts_at?: string | null; ends_at?: string | null };

const readPortalSurface = unstable_cache(async (language: string) => {
  const client = createPublisherServiceClient({ fetch: optionalPublisherSourceFetch });
  if (!client) throw new Error("Publisher portal source unavailable");
  const queryGallery = (format: "horizontal" | "vertical") => client.from("article_featured_videos")
    .select("id, language, format, platform, source_url, title, description, category, duration_label, published_on, status, pinned, show_in_gallery, starts_at, ends_at")
    .eq("language", language).eq("format", format).eq("status", "published").eq("pinned", false).eq("show_in_gallery", true).eq("platform", "youtube")
    .order("published_on", { ascending: false, nullsFirst: false }).order("id").limit(16);
  const [videosRes, bannersRes, settingsRes, horizontalGallery, verticalGallery] = await Promise.all([
    client
      .from("article_featured_videos")
      .select("id, language, format, platform, source_url, embed_url, title, description, thumbnail_url, category, duration_label, published_on, status, pinned, starts_at, ends_at")
      .eq("language", language)
      .eq("status", "published")
      .eq("pinned", true),
    client.from("article_portal_banners").select("id, language, title, subtitle, extra, cta, href, image_desktop, image_mobile, background, open_new_tab, character_image, status, starts_at, ends_at").eq("language", language).eq("position", "lobo"),
    client.from("article_page_settings").select("blocks, status").eq("language", language).maybeSingle(),
    queryGallery("horizontal"), queryGallery("vertical"),
  ]);
  if (videosRes.error || bannersRes.error || settingsRes.error) throw new Error("Publisher portal source unavailable");
  const allBanners = (bannersRes.data ?? []) as WindowedBanner[];
  const settings = settingsRes.data as { blocks?: { key: PortalBlock; enabled: boolean }[]; status?: string } | null;
  return {
    videos: (videosRes.data ?? []) as WindowedVideo[],
    gallery: [...(horizontalGallery.data ?? []), ...(verticalGallery.data ?? [])] as GalleryCandidate[],
    banners: allBanners.filter((row) => row.status === "published"),
    hasBannerRows: allBanners.length > 0,
    blocks: settings?.status === "published" && Array.isArray(settings.blocks) && settings.blocks.length
      ? settings.blocks.filter((block) => block.enabled && DEFAULT_PORTAL_BLOCKS.includes(block.key)).map((block) => block.key)
      : [...DEFAULT_PORTAL_BLOCKS],
    feedPositions: settings?.status === "published" ? readFeedPositions(settings.blocks) : { ...DEFAULT_FEED_POSITIONS },
    playbackPolicy: settings?.status === "published" ? readFeedPlaybackPolicy(settings.blocks) : { ...DEFAULT_FEED_PLAYBACK_POLICY },
  };
}, ["publisher-public-portal-v4-feed-playback"], { revalidate: 300, tags: [PUBLISHER_PORTAL_TAG] });

export async function loadPortalSurface(language: string) {
  try {
    const surface = await readPortalSurface(language);
    // Activation/expiry must follow the clock even when the rows came from cache.
    const now = Date.now();
    const banner = surface.banners.find((row) => activeWindow(row, now)) ?? null;
    const videos = surface.videos.filter((row) => activeWindow(row, now));
    return {
      videos,
      gallery: galleryVideos(surface.gallery, videos, language, now),
      banner,
      bannerOff: !banner && surface.hasBannerRows,
      blocks: surface.blocks,
      feedPositions: surface.feedPositions,
      playbackPolicy: surface.playbackPolicy,
      ready: true,
    };
  } catch {
    return {
      videos: [] as PortalVideo[],
      gallery: [] as PortalVideo[],
      banner: null as PortalBanner | null,
      bannerOff: false,
      blocks: [...DEFAULT_PORTAL_BLOCKS] as PortalBlock[],
      feedPositions: { ...DEFAULT_FEED_POSITIONS },
      playbackPolicy: { autoplay: false, externalPlayers: false },
      ready: false,
    };
  }
}
