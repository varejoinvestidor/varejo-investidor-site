import "server-only";
import { createPublisherServiceClient } from "../supabase/service";
import { unstable_cache } from "next/cache";
import { absoluteSiteUrl } from "../../config/site";
import { getPublisherArticlePath } from "./paths";
import { publishedTranslationAlternates, type PublishedTranslation } from "./articleAlternates";
import { createPublisherPublicClient, optionalPublisherSourceFetch } from "../supabase/public";
import { resolveArticleBannersList } from "../types/banner";
import { emptyArticleVideos, resolveArticleVideos } from "../types/video";
import type { PublicArticleDetail, PublicArticleSummary } from "./types";
import { collectCatalogPages } from "./catalog-pagination";

import { PUBLISHER_SITEMAP_TAG, publisherArticleTags, publisherLanguageTags, publisherTranslationTags } from "./cache-tags";
import { PUBLISHER_CATALOG_TAG, PUBLISHER_CATALOG_TTL_SECONDS, PUBLISHER_CATALOG_RECOVERY_AFTER_SECONDS, classifyCatalogSnapshot, publicCatalogImage } from "./catalog-cache-policy";


type ArticleRow = {
  id: string;
  language?: string;
  translation_group_id?: string | null;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  cover_image: string | null;
  published_at: string;
  updated_at: string;
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  content?: Record<string, unknown>;
  publisher_videos?: unknown;
  references_text: string | null;
  sources: unknown;
  banners?: unknown;
  author_id: string | null;
  category_id: string | null;
  youtube_horizontal?: string | null;
  youtube_vertical?: string | null;
  video_primary?: string | null;
};

async function hydrateSummaries(rows: ArticleRow[]): Promise<PublicArticleSummary[]> {
  // Taxonomy and author labels enrich verified public rows, never determine availability.
  const supabase = createPublisherPublicClient({ optional: true });
  if (!supabase || !rows.length) {
    return rows.map((row) => mapSummary(row, null, null));
  }

  const categoryIds = Array.from(new Set(rows.map((r) => r.category_id).filter(Boolean))) as string[];
  const authorIds = Array.from(new Set(rows.map((r) => r.author_id).filter(Boolean))) as string[];

  const [categoryResult, authorResult] = await Promise.all([
    categoryIds.length
      ? Promise.resolve(supabase.from("categories").select("id, slug, name_pt").in("id", categoryIds)).catch(() => ({ data: null }))
      : Promise.resolve({ data: [] as { id: string; slug: string; name_pt: string }[] }),
    authorIds.length
      ? Promise.resolve(supabase.from("profiles").select("id, full_name").in("id", authorIds)).catch(() => ({ data: null }))
      : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
  ]);

  // A secondary lookup error leaves only the affected label absent.
  const categoryMap = new Map((categoryResult.data ?? []).map((c) => [c.id, c]));
  const authorMap = new Map((authorResult.data ?? []).map((a) => [a.id, a.full_name]));

  return rows.map((row) =>
    mapSummary(row, row.category_id ? categoryMap.get(row.category_id) : null, row.author_id ? authorMap.get(row.author_id) : null),
  );
}

function mapSummary(
  row: ArticleRow,
  category: { slug: string; name_pt: string } | null | undefined,
  authorName: string | null | undefined,
): PublicArticleSummary {
  return {
    id: row.id,
    language: row.language ?? "pt",
    slug: row.slug,
    title: row.title === row.title.toLocaleUpperCase(row.language)
      ? row.title.toLocaleLowerCase(row.language).replace(/\p{L}/u, (first) => first.toLocaleUpperCase(row.language))
      : row.title,
    readingMinutes: row.content ? estimateReadingTimeMinutes(row.content, row.language ?? "pt") : 0,
    subtitle: row.subtitle ?? "",
    excerpt: row.excerpt ?? "",
    cover_image: row.cover_image,
    published_at: row.published_at,
    updated_at: row.updated_at,
    featured: row.featured,
    category_id: row.category_id,
    category_slug: category?.slug ?? null,
    category_name: category?.name_pt ?? null,
    author_name: authorName ?? "Varejo Investidor",
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    videos: resolveArticleVideos({
      youtube_horizontal: row.youtube_horizontal,
      youtube_vertical: row.youtube_vertical,
      video_primary: row.video_primary,
      content: row.content ?? { publisher_videos: row.publisher_videos },
    }),
  };
}

function mapDetail(row: ArticleRow, summary: PublicArticleSummary): PublicArticleDetail {
  const sources = Array.isArray(row.sources)
    ? (row.sources as { label: string; url: string }[]).filter((s) => s?.label && s?.url)
    : [];

  return {
    ...summary,
    translation_group_id: row.translation_group_id ?? null,
    content: (row.content as Record<string, unknown>) ?? { type: "doc", content: [] },
    references_text: row.references_text,
    sources,
    banners: resolveArticleBannersList(row.banners, row.content),
  };
}

const commonColumns =
  "id, slug, language, title, subtitle, excerpt, cover_image, published_at, updated_at, featured, seo_title, seo_description, author_id, category_id";
const videoColumns = "youtube_horizontal, youtube_vertical, video_primary";
// PostgREST projects the one legacy metadata key instead of transferring the entire article document.
const listColumnsLegacy = `${commonColumns}, publisher_videos:content->publisher_videos`;
const listColumns = `${listColumnsLegacy}, ${videoColumns}`;
const detailColumnsLegacy = `${commonColumns}, translation_group_id, content, references_text, sources`;
const detailColumns = `${detailColumnsLegacy}, ${videoColumns}, banners`;
const catalogOrder = "published_at";

async function fetchPublishedArticles(language: string): Promise<PublicArticleSummary[]> {
  const supabase = createPublisherPublicClient({ sourceRead: true });
  if (!supabase) throw new Error("Publisher catalog source unavailable");
  const now = new Date().toISOString();
  let legacy = false;
  const read = (from: number, pageSize: number) => (legacy
    ? supabase.from("articles").select(listColumnsLegacy, from === 0 ? { count: "exact" } : undefined)
    : supabase.from("articles").select(listColumns, from === 0 ? { count: "exact" } : undefined))
    .eq("language", language).eq("status", "published").lte("published_at", now)
    .order("published_at", { ascending: false }).order("id", { ascending: true })
    .range(from, from + pageSize - 1);
  const rows = await collectCatalogPages<ArticleRow>(async (from, size) => {
    let { data, error, count } = await read(from, size);
    if (from === 0 && error && /youtube_|video_primary|column/i.test(error.message)) {
      legacy = true;
      ({ data, error, count } = await read(from, size));
    }
    if (error || !data) throw new Error("Publisher catalog source unavailable");
    return { rows: data as ArticleRow[], total: count };
  }, row => row.id);

  return hydrateSummaries(rows);
}
type ArticleIndexEntry = Pick<ArticleRow, "slug" | "published_at" | "updated_at">;

const readPublishedArticleIndex = (language: string) => unstable_cache(async (): Promise<ArticleIndexEntry[]> => {
  const db = createPublisherPublicClient({ sourceRead: true });
  if (!db) throw new Error("Publisher index source unavailable");
  const now = new Date().toISOString();
  const rows = await collectCatalogPages<ArticleIndexEntry & { id: string }>(async (from, size) => {
    const { data, error, count } = await db.from("articles")
      .select("id, slug, published_at, updated_at", from === 0 ? { count: "exact" } : undefined)
      .eq("language", language)
      .eq("status", "published")
      .lte("published_at", now)
      .order("published_at", { ascending: false }).order("id", { ascending: true })
      .range(from, from + size - 1);
    if (error || !data) throw new Error("Publisher index source unavailable");
    return { rows: data, total: count };
  }, row => row.id, 400);
  return rows.map(({ slug, published_at, updated_at }) => ({ slug, published_at, updated_at }));
}, ["publisher-public-route-index-v3-complete",language], { revalidate: 300, tags: publisherLanguageTags(language) })();

export async function getPublishedArticleIndex(language: string): Promise<ArticleIndexEntry[]> {
  try {
    return await readPublishedArticleIndex(language);
  } catch {
    // Existing bundled archive routes are still available when the origin cannot answer.
    return [];
  }
}

const searchArticleColumns = "id, slug, language, title, subtitle, excerpt, published_at, author_id, category_id";
const readPublisherArticleSearch = (language: string, complete: boolean) => unstable_cache(async () => {
  const db = createPublisherPublicClient({ sourceRead: true });
  if (!db) throw new Error("Publisher search source unavailable");
  const pageSize = 400;
  const now = new Date().toISOString();
  const read = async (from: number, size: number) => {
    const { data, error, count } = await db.from("articles").select(searchArticleColumns, complete && from === 0 ? { count: "exact" } : undefined)
      .eq("language", language)
      .eq("status", "published")
      .lte("published_at", now)
      .order("published_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + size - 1);
    if (error || !data) throw new Error("Publisher search source unavailable");
    return { rows: data as ArticleRow[], total: count };
  };
  const articleRows = complete
    ? await collectCatalogPages(read, row => row.id, pageSize)
    : (await read(0, pageSize)).rows;
  const rows = await hydrateSummaries(articleRows);
  return rows.map(({ id, slug, language, title, subtitle, excerpt, category_name, author_name }) => ({
    id, slug, language, title, subtitle, excerpt, category_name, author_name,
  }));
}, ["publisher-public-search-index-v4",language,String(complete)], { revalidate: 300, tags: publisherLanguageTags(language) })();

export async function getPublisherArticleSearchIndex(language: string, complete = false, strict = false) {
  // Hub searches occur after the catalog was loaded: share the same verified, anonymous cache
  // instead of re-querying every article, category and author on each cold search index key.
  if (complete) {
    try {
      const catalog = await getCachedCatalog(language);
      if (classifyCatalogSnapshot(catalog.capturedAt, Date.now()) === "current") {
        return catalog.articles.map(({ id, slug, language, title, subtitle, excerpt, category_name, author_name }) => ({
          id, slug, language, title, subtitle, excerpt, category_name, author_name,
        }));
      }
    } catch {
      // A fresh narrow search source can still succeed when the richer hub catalog fails.
    }
  }
  try {
    return await readPublisherArticleSearch(language, complete);
  } catch {
    if (strict) throw new Error("Publisher search source unavailable");
    return [];
  }
}

async function refreshCatalog(language: string) {
  const articles = await fetchPublishedArticles(language);
  const siteOrigin = new URL(absoluteSiteUrl("/")).origin;
  const storageOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
    : undefined;
  return {
    capturedAt: new Date().toISOString(),
    articles: articles.map((article) => ({
      ...article,
      cover_image: publicCatalogImage(article.cover_image, siteOrigin, storageOrigin),
    })),
  };
}
const catalogCacheOptions = (language: string) => ({ revalidate: PUBLISHER_CATALOG_TTL_SECONDS, tags: publisherLanguageTags(language) });
const getCachedCatalog = (language: string) => unstable_cache(() => refreshCatalog(language), ["publisher-catalog-v7-full-language",language], catalogCacheOptions(language))();
// A long-stalled SWR cache can persist at a regional edge. The emergency key
// shares a bounded, independently cached source read across requests, only
// after two refresh intervals without a fresh verification.
const readRecoveryCatalog = (language: string) => unstable_cache(async () => {
  try {
    return await refreshCatalog(language);
  } catch {
    console.warn("[publisher-catalog] Recovery source unavailable", language);
    return null; // Cache this failed recovery for the interval, without a freshness timestamp.
  }
}, ["publisher-catalog-recovery-v3",language], catalogCacheOptions(language))();

type PublicCatalogResult =
  | { status: "current" | "snapshot"; capturedAt: string; articles: PublicArticleSummary[] }
  | { status: "unavailable"; capturedAt: null; articles: [] };

export async function getPublicArticleCatalog(language: string): Promise<PublicCatalogResult> {
  try {
    let snapshot = await getCachedCatalog(language);
    if (Date.now() - Date.parse(snapshot.capturedAt) >= PUBLISHER_CATALOG_RECOVERY_AFTER_SECONDS * 1000) {
      try {
        const recovered = await readRecoveryCatalog(language);
        if (recovered && Date.parse(recovered.capturedAt) > Date.parse(snapshot.capturedAt)) snapshot = recovered;
      } catch {
        // Continue serving the already verified catalog; never stamp an error as fresh.
      }
    }
    const status = classifyCatalogSnapshot(snapshot.capturedAt, Date.now());
    if (status === "current") return { ...snapshot, status };
    if (status === "snapshot") {
      const articles = snapshot.articles.map((item) => ({ ...item, videos: emptyArticleVideos() }));
      return { ...snapshot, articles, status };
    }
  } catch {
    // A cold cache cannot supply a previously verified catalog.
  }
  // Cold outage: never replace a previously verified snapshot with an error or a fabricated empty catalog.
  return { status: "unavailable", capturedAt: null, articles: [] };
}

type VerifiedArticle = PublicArticleDetail & { internalAuthorId: string | null };
export async function getPublishedArticleBySlug(slug: string, language = "pt", strict = false): Promise<VerifiedArticle | null> {
  const supabase = createPublisherPublicClient(strict ? { sourceRead: true } : undefined);
  if (!supabase) {
    if (strict) throw new Error("Publisher article source unavailable");
    return null;
  }

  const client = supabase;
  const now = new Date().toISOString();

  async function fetchRow(columns: string) {
    return client
      .from("articles")
      .select(columns)
      .eq("language", language)
      .eq("slug", slug)
      .eq("status", "published")
      .or(`published_at.lte.${now},published_at.is.null`)
      .maybeSingle();
  }

  let result = await fetchRow(detailColumns);
  const missingColumn = /unknown column|column .+ does not exist|could not find .+ column/i;
  if (result.error && missingColumn.test(result.error.message)) {
    result = await fetchRow(detailColumnsLegacy);
  }
  if (result.error) {
    if (strict) throw new Error("Publisher article source unavailable");
    return null;
  }
  if (!result.data) return null;

  const row = result.data as unknown as ArticleRow;
  const [summary] = await hydrateSummaries([row]);
  return { ...mapDetail(row, summary), internalAuthorId: row.author_id };
}

// Called with an already verified published row; the service query exposes only a validated portrait/name.
const readAuthorPresentation = (authorId: string, language: string) => unstable_cache(async (): Promise<Pick<PublicArticleDetail,"author_card"|"author_avatar_url">> => {
  const service = createPublisherServiceClient({ fetch: optionalPublisherSourceFetch });
  if (!service) return {};
  const [profileResult,settingsResult] = await Promise.all([
    service.from("profiles").select("avatar_url, full_name").eq("id", authorId).maybeSingle(),
    service.from("site_settings").select("value").eq("key", `publisher_author_card:${authorId}:${language}`).maybeSingle(),
  ]);
  if (profileResult.error) throw Error("Publisher author unavailable");
  const author = profileResult.data;
  const avatar = author?.avatar_url ? new URL(author.avatar_url) : null;
  const prefix = `/storage/v1/object/public/publisher-media/author-portraits/${authorId}/`;
  const base = service.storage.from("publisher-media").getPublicUrl("author-portraits").data.publicUrl;
  if (!avatar || avatar.origin !== new URL(base).origin || !avatar.pathname.startsWith(prefix) ||
      !/^[a-f0-9-]{36}\.webp$/.test(avatar.pathname.slice(prefix.length)) || avatar.search || avatar.hash || avatar.username || avatar.password) return {};
  const value = settingsResult.data?.value;
  const safeName = typeof value?.name === "string" ? value.name.trim().slice(0,100) : "";
  const description = typeof value?.description === "string" ? value.description.trim().slice(0,420) : "";
  const name = safeName || author?.full_name?.trim().slice(0,100);
  return { author_avatar_url: avatar.href, ...(name ? {author_card:{name,...(description ? {description}: {})}} : {}) };
},["publisher-public-author-presentation-v1",authorId,language],{revalidate:300,tags:[PUBLISHER_CATALOG_TAG]})();
export async function getPublishedArticleAuthorPresentation(article: VerifiedArticle) {
  if (!article.internalAuthorId || !article.published_at || Date.parse(article.published_at)>Date.now()) return {};
  try { return await readAuthorPresentation(article.internalAuthorId,article.language); } catch { return {}; }
}

class PublishedArticleNotFound extends Error {}

/** Cache verified public rows, not origin failures or arbitrary missing paths. */
const readCachedPublishedArticle = (slug: string, language: string) => unstable_cache(async () => {
  const article = await getPublishedArticleBySlug(slug, language, true);
  if (!article) throw new PublishedArticleNotFound();
  return article;
}, ["publisher-public-article-detail-v4-translations",language,slug], {
  revalidate: PUBLISHER_CATALOG_TTL_SECONDS,
  tags: publisherArticleTags(language,slug),
})();

export async function getCachedPublishedArticle(slug: string, language: string) {
  try {
    return await readCachedPublishedArticle(slug, language);
  } catch (error) {
    if (error instanceof PublishedArticleNotFound) return null;
    throw error;
  }
}

// Shared across all translated article routes, not a 24-language fan-out per request.
const readPublishedTranslationGroup = (group: string) => unstable_cache(async (): Promise<PublishedTranslation[]> => {
  const db = createPublisherPublicClient({ optional: true });
  if (!db) throw new Error("Publisher translation source unavailable");
  const { data, error } = await db.from("articles")
    .select("language, slug, published_at, status")
    .eq("translation_group_id", group)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .limit(25);
  if (error || !data || data.length > 24) throw new Error("Publisher translation group unavailable");
  return data;
}, ["publisher-public-translation-group-v2",group], {revalidate:300,tags:publisherTranslationTags(group)})();

export async function getPublishedArticleAlternates(article: PublicArticleDetail) {
  const group = article.translation_group_id;
  if (!group || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(group)) return undefined;
  try {
    return publishedTranslationAlternates(await readPublishedTranslationGroup(group), article);
  } catch {
    // The canonical URL remains available; never advertise unverified siblings.
    return undefined;
  }
}

const readRelatedPool = (language: string, category: string | null, count: number) => unstable_cache(async () => {
  const supabase = createPublisherPublicClient({ optional: true });
  if (!supabase) throw new Error("Publisher related source unavailable");
  function read(columns: string) {
    let query = supabase!.from("articles").select(columns)
      .eq("language", language)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order(catalogOrder, { ascending: false })
      .order("id", { ascending: false })
      .limit(count);
    if (category) query = query.eq("category_id", category);
    return query;
  }
  let { data, error } = await read(listColumns);
  if (error && /youtube_|video_primary|column/i.test(error.message)) ({ data, error } = await read(listColumnsLegacy));
  if (error || !data) throw new Error("Publisher related source unavailable");
  return hydrateSummaries(data as unknown as ArticleRow[]);
}, ["publisher-public-related-by-category-v4",language,category??"",String(count)], {
  revalidate: PUBLISHER_CATALOG_TTL_SECONDS,
  tags: publisherLanguageTags(language),
})();

export async function getRelatedPublishedArticles(article: PublicArticleDetail, limit = 3): Promise<PublicArticleSummary[]> {
  try {
    const items = await readRelatedPool(article.language, article.category_id, limit + 1);
    return items.filter((item) => item.id !== article.id).slice(0, limit);
  } catch {
    return [];
  }
}

export function publisherArticleUrl(slug: string, language = "pt") {
  return absoluteSiteUrl(getPublisherArticlePath(language, slug));
}

// Refresh the complete sitemap index atomically. Do not catch origin errors here:
// a failed refresh must not replace an earlier successful Next Data Cache entry.
const readPublishedSitemapRows = unstable_cache(async () => {
  const { SUPPORTED_LOCALES } = await import("../../i18n/locales");
  const db = createPublisherPublicClient({ sourceRead: true });
  if (!db) throw new Error("Publisher sitemap source unavailable");
  const now = new Date().toISOString();
  const rows = await collectCatalogPages<{ id: string; slug: string; language: string; published_at: string | null; updated_at: string | null }>(async (from, size) => {
    const { data, error, count } = await db.from("articles")
      .select("id, slug, language, published_at, updated_at", from === 0 ? { count: "exact" } : undefined)
      .in("language", [...SUPPORTED_LOCALES])
      .eq("status", "published")
      .or(`published_at.lte.${now},published_at.is.null`)
      .order("id", { ascending: true })
      .range(from, from + size - 1);
    if (error || !data) throw new Error("Publisher sitemap source unavailable");
    return { rows: data, total: count };
  }, row => row.id, 400);
  return rows.map(({ slug, language, published_at, updated_at }) => ({ slug, language, published_at, updated_at }));
}, ["publisher-public-sitemap-index-v5-complete"], { revalidate: 300, tags: [PUBLISHER_CATALOG_TAG,PUBLISHER_SITEMAP_TAG] });

export async function getPublisherSitemapEntries(): Promise<{ url: string; lastModified?: Date }[]> {
  const { SUPPORTED_LOCALES } = await import("../../i18n/locales");
  const { getPublisherHubPath } = await import("./paths");
  const rows = await readPublishedSitemapRows();
  const entries = new Map<string, { url: string; lastModified?: Date }>();
  for (const lang of SUPPORTED_LOCALES) {
    const url = absoluteSiteUrl(getPublisherHubPath(lang));
    entries.set(url, { url });
  }
  for (const row of rows) {
    if (!row.slug || !SUPPORTED_LOCALES.some(locale => locale === row.language)) continue;
    const url = publisherArticleUrl(row.slug, row.language);
    const timestamp = row.updated_at || row.published_at;
    const lastModified = timestamp ? new Date(timestamp) : undefined;
    entries.set(url, lastModified && Number.isFinite(lastModified.getTime()) ? { url, lastModified } : { url });
  }
  return [...entries.values()];
}

import { estimateReadingTimeMinutes } from "./tiptapPlainText";
