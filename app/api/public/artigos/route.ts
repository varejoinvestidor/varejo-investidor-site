import { NextResponse } from "next/server";
import { absoluteSiteUrl } from "../../../../src/config/site";
import { archivePosts } from "../../../../src/data/insights/contingencyArchive";
import { getInsightsPath } from "../../../../src/data/insightsContent";
import { getPublisherArticlePath } from "../../../../src/publisher/public/paths";
import { getPublicArticleCatalog } from "../../../../src/publisher/public/queries";
import { hasArticleVideo, primaryVideoId } from "../../../../src/publisher/types/video";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getPublicArticleCatalog("pt");
  const current = catalog.status === "current";
  const archive = catalog.status === "unavailable";
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": current ? "public, max-age=0, must-revalidate" : "no-store",
    "Vercel-CDN-Cache-Control": current ? "public, s-maxage=300" : "no-store",
  };
  const entries = archive
    ? archivePosts("pt").filter((a) => a.status === "published" && a.date <= new Date().toISOString().slice(0, 10)).map((a) => ({
        title: a.title,
        url: absoluteSiteUrl(getInsightsPath("pt", a.slug)),
        excerpt: a.description,
        publishedAt: a.date,
        category: a.category,
        coverImage: a.image ? new URL(a.image, absoluteSiteUrl("/")).href : null,
      }))
    : catalog.articles.map((a) => {
        const key = hasArticleVideo(a.videos) ? primaryVideoId(a.videos) : null;
        return {
          title: a.title,
          url: absoluteSiteUrl(getPublisherArticlePath("pt", a.slug)),
          excerpt: a.excerpt,
          publishedAt: a.published_at,
          category: a.category_name,
          coverImage: a.cover_image ? new URL(a.cover_image, absoluteSiteUrl("/")).href : null,
          kind: key ? "video" : "article",
          ...(key ? { videoUrl: `https://www.youtube.com/watch?v=${key}` } : {}),
        };
      });

  return NextResponse.json({
    locale: "pt-BR",
    updatedAt: catalog.capturedAt,
    source: archive ? "archive" : catalog.status,
    articles: entries,
  }, { headers });
}
