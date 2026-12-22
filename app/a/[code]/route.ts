import { unstable_cache } from "next/cache";
import { allArchivePosts } from "../../../src/data/insights/contingencyArchive";
import { getInsightsPath, getPostsByLocale } from "../../../src/data/insightsContent";
import { SUPPORTED_LOCALES } from "../../../src/i18n/locales";
import { absoluteSiteUrl } from "../../../src/config/site";
import { getPublisherSitemapEntries } from "../../../src/publisher/public/queries";
import { PUBLISHER_CATALOG_TAG } from "../../../src/publisher/public/catalog-cache-policy";
import { publicArticleShortIndex, publishedArchiveShortPaths } from "../../../src/publisher/public/articleShortLink";

const origin = new URL(absoluteSiteUrl("/")).origin;
const archiveUrls = () => {
  const posts = [
    ...allArchivePosts(),
    ...SUPPORTED_LOCALES.flatMap(locale => getPostsByLocale(locale).filter(post => post.locale === locale)),
  ];
  return publishedArchiveShortPaths(posts, post => getInsightsPath(post.locale, post.slug));
};
const readIndex = unstable_cache(async () => {
  const entries = await getPublisherSitemapEntries();
  return publicArticleShortIndex([...entries.map(entry => entry.url), ...archiveUrls()], origin);
}, ["publisher-short-article-index-v2"], { revalidate: 900, tags: [PUBLISHER_CATALOG_TAG] });

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: { code: string } }) {
  const { code } = params;
  const nonCache = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!/^[0-9a-f]{14}$/.test(code)) return new Response("Not found", { status: 404, headers: nonCache });
  let path: string | null | undefined;
  try { path = (await readIndex())[code]; }
  catch {
    // Do not cache a partial index or declare a Publisher-only article absent.
    path = publicArticleShortIndex(publishedArchiveShortPaths(allArchivePosts(), post => getInsightsPath(post.locale, post.slug)), origin)[code];
    if (!path) return new Response("Temporarily unavailable", { status: 503, headers: nonCache });
    return new Response(null, { status: 307, headers: { ...nonCache, Location: new URL(path, origin).href } });
  }
  if (!path) return new Response("Not found", { status: 404, headers: nonCache });
  return new Response(null, { status: 307, headers: {
    Location: new URL(path, origin).href,
    "Cache-Control": "public, max-age=60",
    "Vercel-CDN-Cache-Control": "public, s-maxage=900",
    "X-Robots-Tag": "noindex",
  } });
}
