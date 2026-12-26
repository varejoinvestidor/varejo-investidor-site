import { NextResponse } from "next/server";
import { absoluteSiteUrl } from "../../../../src/config/site";
import { getPublisherArticlePath } from "../../../../src/publisher/public/paths";
import { getPublicArticleCatalog } from "../../../../src/publisher/public/queries";
import { catalogCdnFreshSeconds } from "../../../../src/publisher/public/catalog-cache-policy";
import { hasArticleVideo, primaryVideoId } from "../../../../src/publisher/types/video";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getPublicArticleCatalog("pt");
  const current = catalog.status === "current";
  const unavailable = catalog.status === "unavailable";
  const remaining = current ? catalogCdnFreshSeconds(catalog.capturedAt, Date.now()) : 0;
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": current ? "public, max-age=0, must-revalidate" : "no-store",
    "Vercel-CDN-Cache-Control": remaining > 0 ? `public, s-maxage=${remaining}` : "no-store",
  };
  const entries = catalog.articles.map((a) => {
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
    source: catalog.status,
    articles: entries,
  }, { headers, status: unavailable ? 503 : 200 });
}
