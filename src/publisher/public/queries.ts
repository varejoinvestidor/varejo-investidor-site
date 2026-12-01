import { absoluteSiteUrl } from "../../config/site";
import { getPublisherArticlePath } from "./paths";
import { createPublisherPublicClient } from "../supabase/public";
import { resolveArticleBannersList } from "../types/banner";
import { emptyArticleVideos, resolveArticleVideos } from "../types/video";
import type { PublicArticleDetail, PublicArticleSummary } from "./types";

const PUBLIC_ARTICLE_PATH = "/artigos";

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
  const supabase = createPublisherPublicClient();
  if (!supabase || !rows.length) {
    return rows.map((row) => mapSummary(row, null, null));
  }

  const categoryIds = Array.from(new Set(rows.map((r) => r.category_id).filter(Boolean))) as string[];
  const authorIds = Array.from(new Set(rows.map((r) => r.author_id).filter(Boolean))) as string[];

  const [{ data: categories }, { data: authors }] = await Promise.all([
    categoryIds.length
      ? supabase.from("categories").select("id, slug, name_pt").in("id", categoryIds)
      : Promise.resolve({ data: [] as { id: string; slug: string; name_pt: string }[] }),
    authorIds.length
      ? supabase.from("profiles").select("id, full_name").in("id", authorIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
  ]);

  const categoryMap = new Map((categories ?? []).map((c) => [c.id, c]));
  const authorMap = new Map((authors ?? []).map((a) => [a.id, a.full_name]));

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
    readingMinutes: estimateReadingTimeMinutes(row.content ?? {}),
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
      content: row.content ?? {},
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

const listColumns =
  "id, slug, language, title, subtitle, excerpt, cover_image, published_at, updated_at, featured, seo_title, seo_description, author_id, category_id, youtube_horizontal, youtube_vertical, video_primary, content";

const listColumnsLegacy =
  "id, slug, language, title, subtitle, excerpt, cover_image, published_at, updated_at, featured, seo_title, seo_description, author_id, category_id, content";

const detailColumns = `${listColumns}, references_text, sources, banners`;
const detailColumnsLegacy = `${listColumnsLegacy}, references_text, sources`;

export async function getPublishedArticles(language = "pt", limit = 48): Promise<PublicArticleSummary[]> {
  const supabase = createPublisherPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("articles")
    .select(listColumns)
    .eq("language", language)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error && /youtube_|video_primary|column/i.test(error.message)) {
    const fallback = await supabase
      .from("articles")
      .select(listColumnsLegacy)
      .eq("language", language)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(limit);
    if (!fallback.error && fallback.data) return hydrateSummaries(fallback.data as ArticleRow[]);
  }

  if (error || !data) return [];
  return hydrateSummaries(data as ArticleRow[]);
}

export async function getPublishedArticleBySlug(slug: string, language = "pt"): Promise<PublicArticleDetail | null> {
  const supabase = createPublisherPublicClient();
  if (!supabase) return null;

  const client = supabase;
  const now = new Date().toISOString();

  async function fetchRow(columns: string, publishedFilter: "lte" | "null") {
    let query = client
      .from("articles")
      .select(columns)
      .eq("language", language)
      .eq("slug", slug)
      .eq("status", "published");
    query = publishedFilter === "lte" ? query.lte("published_at", now) : query.is("published_at", null);
    return query.maybeSingle();
  }

  let row: ArticleRow | null = null;
  for (const columns of [detailColumns, detailColumnsLegacy]) {
    for (const publishedFilter of ["lte", "null"] as const) {
      const { data, error } = await fetchRow(columns, publishedFilter);
      if (!error && data && typeof data === "object" && "id" in data) {
        row = data as ArticleRow;
        break;
      }
    }
    if (row) break;
  }

  if (!row) return null;

  if (!row.banners && row.id) {
    const { data: bannerOnly } = await client.from("articles").select("banners").eq("id", row.id).maybeSingle();
    if (bannerOnly && typeof bannerOnly === "object" && "banners" in bannerOnly) {
      row = { ...row, banners: bannerOnly.banners };
    }
  }

  const [summary] = await hydrateSummaries([row]);
  return mapDetail(row, summary);
}

export async function getRelatedPublishedArticles(article: PublicArticleDetail, limit = 3): Promise<PublicArticleSummary[]> {
  const supabase = createPublisherPublicClient();
  if (!supabase) return [];

  let query = supabase
    .from("articles")
    .select(listColumns)
    .eq("language", article.language)
    .eq("status", "published")
    .neq("id", article.id)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limit);

  if (article.category_id) {
    query = query.eq("category_id", article.category_id);
  }

  const { data } = await query;
  return hydrateSummaries((data as ArticleRow[]) ?? []);
}

export function publisherArticleUrl(slug: string, language = "pt") {
  return absoluteSiteUrl(getPublisherArticlePath(language, slug));
}

export async function getPublisherSitemapEntries(): Promise<{ url: string; lastModified: Date }[]> {
  const { SUPPORTED_LOCALES } = await import("../../i18n/locales");
  const { getPublisherHubPath } = await import("./paths");

  const byLocale = await Promise.all(SUPPORTED_LOCALES.map((lang) => getPublishedArticles(lang, 500)));
  const hubSeen = new Set<string>();
  const entries: { url: string; lastModified: Date }[] = [];

  for (let i = 0; i < SUPPORTED_LOCALES.length; i++) {
    const lang = SUPPORTED_LOCALES[i];
    const articles = byLocale[i];
    const hub = getPublisherHubPath(lang);
    if (!hubSeen.has(hub)) {
      hubSeen.add(hub);
      entries.push({ url: absoluteSiteUrl(hub), lastModified: new Date() });
    }
    for (const a of articles) {
      entries.push({
        url: publisherArticleUrl(a.slug, a.language),
        lastModified: new Date(a.updated_at || a.published_at),
      });
    }
  }

  return entries;
}

export async function incrementArticleViews(id: string) {
  const supabase = createPublisherPublicClient();
  if (!supabase) return;
  await supabase.rpc("increment_article_views", { article_id: id });
}
import { estimateReadingTimeMinutes } from "./tiptapPlainText";
