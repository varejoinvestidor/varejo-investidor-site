"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLISHER_PORTAL_TAG } from "./queries";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { requirePublisherManagerPage } from "../admin/requireAdminPage";
import { getPublisherHubPath } from "../public/paths";
import { createPublisherServiceClient } from "../supabase/service";
import { DEFAULT_PORTAL_BLOCKS, type PortalBlock } from "./copy";

function httpsUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("URL inválida.");
  }
  if (url.protocol !== "https:") throw new Error("Use uma URL https.");
  return url.toString();
}

async function db() {
  await requirePublisherManagerPage();
  const client = createPublisherServiceClient();
  if (!client) throw new Error("Serviço do banco indisponível.");
  return client;
}

async function history(entity: string, entityId: string, action: string, snapshot: unknown) {
  const client = createPublisherServiceClient();
  if (!client) return;
  await client.from("article_media_history").insert({
    entity,
    entity_id: entityId,
    action,
    snapshot,
  });
}

function refreshHubs() {
  revalidateTag(PUBLISHER_PORTAL_TAG);
  for (const locale of SUPPORTED_LOCALES) revalidatePath(getPublisherHubPath(locale));
}

export async function saveFeaturedVideo(formData: FormData) {
  const client = await db();
  const id = String(formData.get("id") ?? "");
  const language = String(formData.get("language") ?? "pt");
  const format = String(formData.get("format") ?? "horizontal") === "vertical" ? "vertical" : "horizontal";
  const status = String(formData.get("status") ?? "draft");
  const pinned = formData.get("pinned") === "on";
  const row = {
    language,
    format,
    platform: String(formData.get("platform") ?? "youtube").slice(0, 40),
    source_url: httpsUrl(String(formData.get("source_url") ?? "")),
    embed_url: String(formData.get("embed_url") ?? "").trim() ? httpsUrl(String(formData.get("embed_url"))) : null,
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    thumbnail_url: String(formData.get("thumbnail_url") ?? "").trim() ? httpsUrl(String(formData.get("thumbnail_url"))) : null,
    category: String(formData.get("category") ?? "").trim() || null,
    duration_label: String(formData.get("duration_label") ?? "").trim() || null,
    published_on: String(formData.get("published_on") ?? "").trim() || null,
    status: status === "published" || status === "archived" ? status : "draft",
    pinned,
    ...(formData.has("gallery_enabled") ? { show_in_gallery: formData.get("show_in_gallery") === "on" } : {}),
    starts_at: String(formData.get("starts_at") ?? "").trim() || null,
    ends_at: String(formData.get("ends_at") ?? "").trim() || null,
    updated_at: new Date().toISOString(),
  };
  if (!row.title || !row.source_url) throw new Error("Título e URL são obrigatórios.");
  if (pinned && row.status === "published") {
    await client
      .from("article_featured_videos")
      .update({ pinned: false, updated_at: row.updated_at })
      .eq("language", language)
      .eq("format", format)
      .eq("pinned", true)
      .neq("id", id || "00000000-0000-0000-0000-000000000000");
  }
  const result = id
    ? await client.from("article_featured_videos").update(row).eq("id", id).select("id").single()
    : await client.from("article_featured_videos").insert(row).select("id").single();
  if (result.error) throw new Error(result.error.message);
  await history("video", result.data.id, id ? "update" : "create", row);
  const copyTo = String(formData.get("copy_to") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => SUPPORTED_LOCALES.includes(item as (typeof SUPPORTED_LOCALES)[number]) && item !== language);
  for (const target of copyTo) {
    await client.from("article_featured_videos").insert({ ...row, language: target, pinned: false, status: "draft", ...(formData.has("gallery_enabled") ? { show_in_gallery: false } : {}) });
  }
  refreshHubs();
}

export async function savePortalBanner(formData: FormData) {
  const client = await db();
  const id = String(formData.get("id") ?? "");
  const languages = String(formData.get("languages") || formData.get("language") || "pt")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const row = {
    internal_name: String(formData.get("internal_name") ?? "Canal Nível Lobo").slice(0, 120),
    title: String(formData.get("title") ?? "").trim(),
    subtitle: String(formData.get("subtitle") ?? "").trim(),
    extra: String(formData.get("extra") ?? "").trim(),
    cta: String(formData.get("cta") ?? "").trim(),
    href: String(formData.get("href") ?? "").trim() ? httpsUrl(String(formData.get("href"))) : "",
    image_desktop: String(formData.get("image_desktop") ?? "").trim() || null,
    image_mobile: String(formData.get("image_mobile") ?? "").trim() || null,
    character_image: String(formData.get("character_image") ?? "").trim() || "/characters/partners-etapa-lobo.webp",
    background: /^#[0-9a-fA-F]{3,8}$/.test(String(formData.get("background") ?? "")) ? String(formData.get("background")) : "#050505",
    status: ["draft", "published", "archived"].includes(String(formData.get("status"))) ? String(formData.get("status")) : "draft",
    position: "lobo",
    starts_at: String(formData.get("starts_at") ?? "").trim() || null,
    ends_at: String(formData.get("ends_at") ?? "").trim() || null,
    open_new_tab: formData.get("open_new_tab") === "on",
    updated_at: new Date().toISOString(),
  };
  for (const language of languages) {
    const existing = id && languages.length === 1
      ? { data: { id } }
      : await client.from("article_portal_banners").select("id").eq("language", language).eq("position", "lobo").maybeSingle();
    const payload = { ...row, language };
    const saved = existing.data?.id
      ? await client.from("article_portal_banners").update(payload).eq("id", existing.data.id).select("id").single()
      : await client.from("article_portal_banners").insert(payload).select("id").single();
    if (saved.error) throw new Error(saved.error.message);
    await history("banner", saved.data.id, "save", payload);
  }
  refreshHubs();
}

export async function savePortalSettings(formData: FormData) {
  const client = await db();
  const language = String(formData.get("language") ?? "pt");
  const status = formData.get("status") === "published" ? "published" : "draft";
  const blocks = DEFAULT_PORTAL_BLOCKS.map((key) => ({
    key: key as PortalBlock,
    enabled: formData.get(`enabled_${key}`) === "on",
    order: Number(formData.get(`order_${key}`) ?? 0),
  }))
    .sort((a, b) => a.order - b.order);
  const result = await client.from("article_page_settings").upsert({
    language,
    blocks,
    status,
    updated_at: new Date().toISOString(),
  });
  if (result.error) throw new Error(result.error.message);
  await history("settings", language, status, blocks);
  refreshHubs();
}
