import { NextResponse } from "next/server";
import { isSupportedLocale } from "../../../../src/i18n/locales";
import { archivePosts } from "../../../../src/data/insights/contingencyArchive";
import { getCategoryLabel, getPostsByLocale } from "../../../../src/data/insightsContent";
import { getPublisherArticleSearchIndex } from "../../../../src/publisher/public/queries";
import { searchCatalog } from "../../../../src/publisher/public/catalogSearch";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = params.get("locale") ?? "pt";
  const query = params.get("q")?.trim() ?? "";
  if (!isSupportedLocale(locale) || query.length < 2 || query.length > 120) return NextResponse.json({ results: [] });
  const date = new Date().toISOString().slice(0, 10);
  const rows = await getPublisherArticleSearchIndex(locale, true);
  const known = [...rows.map(row => ({ slug: row.slug, title: row.title, excerpt: row.excerpt || row.subtitle, category: row.category_name ?? null })),
    ...[...archivePosts(locale), ...getPostsByLocale(locale)].filter(item => item.locale === locale && item.status === "published" && item.date <= date)
      .map(item => ({ slug: item.slug, title: item.title, excerpt: item.description, category: getCategoryLabel(locale, item.category) })),
  ];
  return NextResponse.json({ results: searchCatalog(query, known) }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
}
