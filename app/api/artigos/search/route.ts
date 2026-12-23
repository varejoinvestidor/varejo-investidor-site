import { NextResponse } from "next/server";
import { isLimitedWebsiteLocale, isSupportedLocale } from "../../../../src/i18n/locales";
import { archivePosts } from "../../../../src/data/insights/contingencyArchive";
import { getCategoryLabel, getPostsByLocale } from "../../../../src/data/insightsContent";
import { getPublisherArticleSearchIndex } from "../../../../src/publisher/public/queries";
import { prioritizeFixedLocalArticles } from "../../../../src/publisher/public/fixedLocalArticles";
import { searchCatalog } from "../../../../src/publisher/public/catalogSearch";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = params.get("locale") ?? "pt";
  const query = params.get("q")?.trim() ?? "";
  if (!isSupportedLocale(locale) || query.length < 2 || query.length > 120) return NextResponse.json({ results: [] });
  const date = new Date().toISOString().slice(0, 10);
  let rows: Awaited<ReturnType<typeof getPublisherArticleSearchIndex>>;
  try {
    rows = await getPublisherArticleSearchIndex(locale, true, true);
  } catch {
    return NextResponse.json({ results: [], source: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const publisher = rows.map((row) => ({
    language: locale, slug: row.slug, title: row.title, excerpt: row.excerpt || row.subtitle,
    category: row.category_name ?? null, featured: false,
  }));
  const isPublicToday = (post: ReturnType<typeof archivePosts>[number]) =>
    post.locale === locale && post.status === "published" && post.date <= date;
  const toSearchEntry = (post: ReturnType<typeof archivePosts>[number]) => ({
    language: post.locale, slug: post.slug, title: post.title, excerpt: post.description,
    category: getCategoryLabel(locale, post.category), featured: false,
  });
  const archive = archivePosts(locale).filter(isPublicToday).map(toSearchEntry);
  const legacy = getPostsByLocale(locale).filter(isPublicToday).map(toSearchEntry);
  const ranked = isLimitedWebsiteLocale(locale)
    ? prioritizeFixedLocalArticles(locale, archive, [...publisher, ...legacy])
    : publisher;
  const known = ranked.map(({ slug, title, excerpt, category }) => ({ slug, title, excerpt, category }));
  return NextResponse.json({ results: searchCatalog(query, known), source: "publisher" }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
}
