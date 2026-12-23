import "server-only";
import { createPublisherServiceClient } from "../supabase/service";
import { unstable_cache } from "next/cache";
import { absoluteSiteUrl } from "../../config/site";
import { getPublisherArticlePath } from "./paths";
import { createPublisherPublicClient, publicSourceFetch } from "../supabase/public";
import { resolveArticleBannersList } from "../types/banner";
import { emptyArticleVideos, resolveArticleVideos } from "../types/video";
import type { PublicArticleDetail, PublicArticleSummary } from "./types";

import { PUBLISHER_CATALOG_TAG, PUBLISHER_CATALOG_TTL_SECONDS, classifyCatalogSnapshot, publicCatalogImage } from "./catalog-cache-policy";


type ArticleRow = {
  id: string;
  language?: string;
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

async function hydrateSummaries(rows: ArticleRow[], strictClient?: NonNullable<ReturnType<typeof createPublisherPublicClient>>): Promise<PublicArticleSummary[]> {
  const supabase = strictClient ?? createPublisherPublicClient();
  if (!supabase || !rows.length) {
    return rows.map((row) => mapSummary(row, null, null));
  }

  const categoryIds = Array.from(new Set(rows.map((r) => r.category_id).filter(Boolean))) as string[];
  const authorIds = Array.from(new Set(rows.map((r) => r.author_id).filter(Boolean))) as string[];

  const [categoryResult, authorResult] = await Promise.all([
    categoryIds.length
      ? supabase.from("categories").select("id, slug, name_pt").in("id", categoryIds)
      : Promise.resolve({ data: [] as { id: string; slug: string; name_pt: string }[] }),
    authorIds.length
      ? supabase.from("profiles").select("id, full_name").in("id", authorIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
  ]);

  if (strictClient && (
    ("error" in categoryResult && categoryResult.error) || ("error" in authorResult && authorResult.error)
  )) throw new Error("Publisher catalog taxonomy source unavailable");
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
const detailColumnsLegacy = `${commonColumns}, content, references_text, sources`;
const detailColumns = `${detailColumnsLegacy}, ${videoColumns}, banners`;
const catalogOrder = "published_at";

async function fetchPublishedArticles(language: string): Promise<PublicArticleSummary[]> {
  const supabase = createPublisherPublicClient({ sourceRead: true });
  if (!supabase) throw new Error("Publisher catalog source unavailable");
  const rows: ArticleRow[] = [];
  const pageSize = 200;
  const now = new Date().toISOString();
  let legacy = false;
  const read = (from: number) => (legacy
    ? supabase.from("articles").select(listColumnsLegacy)
    : supabase.from("articles").select(listColumns))
    .eq("language", language).eq("status", "published").lte("published_at", now)
    .order("published_at", { ascending: false }).order("id", { ascending: true })
    .range(from, from + pageSize - 1);
  for (let from = 0; ; from += pageSize) {
    let { data, error } = await read(from);
    if (from === 0 && error && /youtube_|video_primary|column/i.test(error.message)) {
      legacy = true;
      ({ data, error } = await read(from));
    }
    if (error || !data) throw new Error("Publisher catalog source unavailable");
    rows.push(...(data as ArticleRow[]));
    if (data.length < pageSize) break;
  }
  return hydrateSummaries(rows, supabase);
}
type ArticleIndexEntry = Pick<ArticleRow, "slug" | "published_at" | "updated_at">;

const readPublishedArticleIndex = unstable_cache(async (language: string): Promise<ArticleIndexEntry[]> => {
  const db = createPublisherPublicClient({ sourceRead: true });
  if (!db) throw new Error("Publisher index source unavailable");
  const { data, error } = await db.from("articles")
    .select("slug, published_at, updated_at")
    .eq("language", language)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(500);
  if (error || !data) throw new Error("Publisher index source unavailable");
  return data;
}, ["publisher-public-route-index-v1"], { revalidate: 900, tags: [PUBLISHER_CATALOG_TAG] });

export async function getPublishedArticleIndex(language: string): Promise<ArticleIndexEntry[]> {
  try {
    return await readPublishedArticleIndex(language);
  } catch {
    // Existing bundled archive routes are still available when the origin cannot answer.
    return [];
  }
}

const searchArticleColumns = "id, slug, language, title, subtitle, excerpt, published_at, author_id, category_id";
const readPublisherArticleSearch = unstable_cache(async (language: string, complete: boolean) => {
  const db = createPublisherPublicClient({ sourceRead: true });
  if (!db) throw new Error("Publisher search source unavailable");
  const pageSize = 400;
  const articleRows: ArticleRow[] = [];
  const now = new Date().toISOString();
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("articles").select(searchArticleColumns)
      .eq("language", language)
      .eq("status", "published")
      .lte("published_at", now)
      .order("published_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error || !data) throw new Error("Publisher search source unavailable");
    articleRows.push(...(data as ArticleRow[]));
    if (!complete || data.length < pageSize) break;
  }
  const rows = await hydrateSummaries(articleRows, db);
  return rows.map(({ id, slug, language, title, subtitle, excerpt, category_name, author_name }) => ({
    id, slug, language, title, subtitle, excerpt, category_name, author_name,
  }));
}, ["publisher-public-search-index-v2"], { revalidate: 600, tags: [PUBLISHER_CATALOG_TAG] });

export async function getPublisherArticleSearchIndex(language: string, complete = false, strict = false) {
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
const catalogCacheOptions = { revalidate: PUBLISHER_CATALOG_TTL_SECONDS, tags: [PUBLISHER_CATALOG_TAG] };
const getCachedCatalog = unstable_cache(refreshCatalog, ["publisher-catalog-v5-full-language"], catalogCacheOptions);
// A long-stalled SWR cache can persist at a regional edge. The emergency key
// shares a bounded, independently cached source read across requests, only
// after three refresh intervals without a fresh verification.
const readRecoveryCatalog = unstable_cache(async (language: string) => {
  try {
    return await refreshCatalog(language);
  } catch {
    console.warn("[publisher-catalog] Recovery source unavailable", language);
    return null; // Cache this failed recovery for the interval, without a freshness timestamp.
  }
}, ["publisher-catalog-recovery-v1"], catalogCacheOptions);

type PublicCatalogResult =
  | { status: "current" | "snapshot"; capturedAt: string; articles: PublicArticleSummary[] }
  | { status: "unavailable"; capturedAt: null; articles: [] };

export async function getPublicArticleCatalog(language: string): Promise<PublicCatalogResult> {
  try {
    let snapshot = await getCachedCatalog(language);
    if (Date.now() - Date.parse(snapshot.capturedAt) >= PUBLISHER_CATALOG_TTL_SECONDS * 3 * 1000) {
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

export async function getPublishedArticleBySlug(slug: string, language = "pt", strict = false): Promise<PublicArticleDetail | null> {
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
  const [summary] = await hydrateSummaries([row], strict ? client : undefined);
  const detail = mapDetail(row, summary);
  // This lookup runs only after the anonymous client has verified the published article.
  if (!row.author_id || !row.published_at || row.published_at > now) return detail;
  try {
    const service = createPublisherServiceClient({ fetch: publicSourceFetch });
    if (!service) return detail;
    const { data: author } = await service.from("profiles")
      .select("avatar_url, full_name").eq("id", row.author_id).maybeSingle();
    const avatar = author?.avatar_url ? new URL(author.avatar_url) : null;
    const prefix = `/storage/v1/object/public/publisher-media/author-portraits/${row.author_id}/`;
    const base = service.storage.from("publisher-media").getPublicUrl("author-portraits").data.publicUrl;
    if (
      avatar && avatar.origin === new URL(base).origin && avatar.pathname.startsWith(prefix)
      && /^[a-f0-9-]{36}\.webp$/.test(avatar.pathname.slice(prefix.length))
      && !avatar.search && !avatar.hash && !avatar.username && !avatar.password
    ) {
      // Request the single editorial setting matching this published author ID and locale.
      const { data: setting } = await service.from("site_settings").select("value")
        .eq("key", `publisher_author_card:${row.author_id}:${detail.language}`).maybeSingle();
      const value = setting?.value;
      const safeName = typeof value?.name === "string" ? value.name.trim().slice(0, 100) : "";
      const description = typeof value?.description === "string" ? value.description.trim().slice(0, 420) : "";
      const name = safeName || author?.full_name?.trim().slice(0, 100);
      return {
        ...detail,
        author_avatar_url: avatar.href,
        ...(name ? { author_card: { name, ...(description ? { description } : {}) } } : {}),
      };
    }
  } catch {
    // A missing or unavailable portrait must not prevent the article from opening.
  }
  return detail;
}

class PublishedArticleNotFound extends Error {}

/** Cache verified public rows, not origin failures or arbitrary missing paths. */
const readCachedPublishedArticle = unstable_cache(async (slug: string, language: string) => {
  const article = await getPublishedArticleBySlug(slug, language, true);
  if (!article) throw new PublishedArticleNotFound();
  return article;
}, ["publisher-public-article-detail-v2-reading-time"], {
  revalidate: PUBLISHER_CATALOG_TTL_SECONDS,
  tags: [PUBLISHER_CATALOG_TAG],
});

export async function getCachedPublishedArticle(slug: string, language: string) {
  try {
    return await readCachedPublishedArticle(slug, language);
  } catch (error) {
    if (error instanceof PublishedArticleNotFound) return null;
    throw error;
  }
}

const readRelatedPool = unstable_cache(async (language: string, category: string | null, count: number) => {
  const supabase = createPublisherPublicClient({ sourceRead: true });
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
  return hydrateSummaries(data as unknown as ArticleRow[], supabase);
}, ["publisher-public-related-by-category-v3-reading-time"], {
  revalidate: PUBLISHER_CATALOG_TTL_SECONDS,
  tags: [PUBLISHER_CATALOG_TAG],
});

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
  const pageSize = 400;
  const now = new Date().toISOString();
  const rows: Array<{ slug: string; language: string; published_at: string | null; updated_at: string | null }> = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("articles")
      .select("slug, language, published_at, updated_at")
      .in("language", [...SUPPORTED_LOCALES])
      .eq("status", "published")
      .or(`published_at.lte.${now},published_at.is.null`)
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error || !data) throw new Error("Publisher sitemap source unavailable");
    rows.push(...data);
    if (data.length < pageSize) break;
  }
  return rows;
}, ["publisher-public-sitemap-index-v3"], { revalidate: 900, tags: [PUBLISHER_CATALOG_TAG] });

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
