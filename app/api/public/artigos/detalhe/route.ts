import { absoluteSiteUrl } from "../../../../../src/config/site";
import { archivePosts } from "../../../../../src/data/insights/contingencyArchive";
import { getCategoryLabel, getInsightsPath, getPost } from "../../../../../src/data/insightsContent";
import { getPublisherArticlePath } from "../../../../../src/publisher/public/paths";
import { getCachedPublishedArticle } from "../../../../../src/publisher/public/queries";
import { archiveReader, publisherReader, publishedAt } from "../../../../../src/publisher/public/readerPayload";
import { articleReaderOptions, createArticleReaderGet } from "../../../../../src/publisher/public/readerRoute";

export const dynamic = "force-dynamic";
const origin = new URL(absoluteSiteUrl("/")).origin;
function storageOrigin() {
  try {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return raw ? new URL(raw).origin : undefined;
  } catch {
    return undefined;
  }
}

export const OPTIONS = articleReaderOptions;
export const GET = createArticleReaderGet(async (language, slug) => {
  let unavailable = false;
  // Same anonymous, RLS-checked published detail query and revalidation as the site.
  const article = await getCachedPublishedArticle(slug, language).catch(() => { unavailable = true; return null; });
  const storage = storageOrigin();
  if (article) {
    return publisherReader(article, absoluteSiteUrl(getPublisherArticlePath(language, slug)), origin, storage);
  }
  const archived = archivePosts(language).find(post => post.slug === slug && post.status === "published" && publishedAt(post.date));
  const fallback = archived ?? (unavailable ? null : getPost(language, slug));
  if (fallback) {
    const output = archiveReader(fallback, language, absoluteSiteUrl(getInsightsPath(language, slug)),
      getCategoryLabel(language, fallback.category), origin, storage);
    if (output) return output;
  }
  if (unavailable) throw new Error("Public article origin unavailable");
  return null;
});
