import { whatsappChannels, siteLocaleToWhatsAppLocale } from "../../data/whatsappChannels";
import { createPublisherServiceClient } from "../supabase/service";
import { DEFAULT_PORTAL_BLOCKS, type PortalBlock } from "./copy";
import type { PortalVideo } from "./playback";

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

function db() {
  return createPublisherServiceClient();
}

function activeWindow(row: { starts_at?: string | null; ends_at?: string | null }, now = Date.now()) {
  if (row.starts_at && new Date(row.starts_at).getTime() > now) return false;
  if (row.ends_at && new Date(row.ends_at).getTime() < now) return false;
  return true;
}

export async function loadPortalSurface(language: string) {
  const client = db();
  const empty = {
    videos: [] as PortalVideo[],
    banner: null as PortalBanner | null,
    bannerOff: false,
    blocks: [...DEFAULT_PORTAL_BLOCKS] as PortalBlock[],
    ready: false,
  };
  if (!client) return empty;
  const [videosRes, bannersRes, settingsRes] = await Promise.all([
    client
      .from("article_featured_videos")
      .select("id, language, format, platform, source_url, embed_url, title, description, thumbnail_url, category, duration_label, published_on, status, pinned, starts_at, ends_at")
      .eq("language", language)
      .eq("status", "published")
      .eq("pinned", true),
    client.from("article_portal_banners").select("*").eq("language", language).eq("position", "lobo"),
    client.from("article_page_settings").select("blocks, status").eq("language", language).maybeSingle(),
  ]);
  if (videosRes.error && /article_featured_videos|schema cache|does not exist/i.test(videosRes.error.message)) return empty;
  const videos = ((videosRes.data ?? []) as PortalVideo[]).filter((row) => activeWindow(row as PortalVideo & { starts_at?: string | null; ends_at?: string | null }));
  const bannerRows = (bannersRes.data ?? []) as (PortalBanner & { starts_at?: string | null; ends_at?: string | null; status?: string })[];
  const published = bannerRows.find((row) => row.status === "published" && activeWindow(row));
  const banner = published ?? null;
  const bannerOff = !published && bannerRows.length > 0;
  const settings = settingsRes.data as { blocks?: { key: PortalBlock; enabled: boolean }[]; status?: string } | null;
  const blocks =
    settings?.status === "published" && Array.isArray(settings.blocks) && settings.blocks.length
      ? settings.blocks.filter((block) => block.enabled).map((block) => block.key)
      : [...DEFAULT_PORTAL_BLOCKS];
  return { videos, banner, bannerOff, blocks, ready: true };
}
