import { cache } from "react";
import { unstable_noStore } from "next/cache";
import { serializeJsonLd } from "../../security/serializeJsonLd";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublisherArtigosHub } from "../../components/publisher/PublisherArtigosHub";
import { PublisherArticleView } from "../../components/publisher/PublisherArticleView";
import { InsightPostPage } from "../../components/InsightPostPage";
import type { Locale } from "../../i18n";
import { getPost, getPostsByLocale, getCategoryLabel } from "../../data/insightsContent";
import { editorialPosts } from "../../data/insights/registry";
import { emptyArticleVideos } from "../types/video";
import type { PublicArticleSummary } from "./types";
import { createInsightPostMetadata } from "../../data/insightsMetadata";
import { getPublisherHubCopy } from "./hubCopy";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
  getPublicArticleCatalog,
  getRelatedPublishedArticles,
  incrementArticleViews,
} from "./queries";
import { getPublisherHubPath } from "./paths";
import { publisherArticleJsonLd, publisherArticleMetadata, publisherBreadcrumbJsonLd, publisherHubJsonLd, publisherHubMetadataForLocale } from "./metadata";
import { dedicatedLoboChannel, loadPortalSurface } from "../portal/queries";
import { videoObjectJsonLd } from "../portal/playback";


const getRouteArticle = cache(async (language: string, slug: string) => {
  try {
    return { article: await getPublishedArticleBySlug(slug, language, true), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

function publicArchive(pageLocale: Locale) {
  const today = new Date().toISOString().slice(0, 10);
  return editorialPosts.filter((post) => post.locale === pageLocale && post.status === "published" && post.date <= today);
}

function archivedSummaries(pageLocale: Locale): PublicArticleSummary[] {
  return publicArchive(pageLocale).map((post) => ({
    id: `archive:${post.slug}`, language: pageLocale, slug: post.slug, title: post.title, subtitle: post.subtitle,
    excerpt: post.description, cover_image: post.image, published_at: post.date, updated_at: post.dateModified,
    featured: Boolean(post.featured), readingMinutes: Number.parseInt(post.readingTime, 10) || 5,
    category_id: null, category_slug: post.category, category_name: getCategoryLabel(pageLocale, post.category),
    author_name: post.author, seo_title: post.seoTitle, seo_description: post.seoDescription, videos: emptyArticleVideos(),
  }));
}

function archiveArticle(pageLocale: Locale, slug: string) {
  return publicArchive(pageLocale).find((post) => post.slug === slug);
}

export function createPublisherHubMetadata(language: string, pageLocale: Locale): Metadata {
  return publisherHubMetadataForLocale(language, pageLocale, getPublisherHubPath(language));
}

export async function PublisherArticlesHubPage({
  language,
  pageLocale,
}: {
  language: string;
  pageLocale: Locale;
}) {
  const catalog = await getPublicArticleCatalog(language);
  const surface = catalog.status === "current" ? await loadPortalSurface(language) : null;
  if (catalog.status !== "current") unstable_noStore();
  const articles = catalog.status === "unavailable" ? archivedSummaries(pageLocale) : catalog.articles;
  const notice = catalog.status === "current" ? undefined
    : catalog.status === "snapshot" ? { kind: "snapshot" as const, capturedAt: catalog.capturedAt }
    : { kind: articles.length ? "archive" as const : "unavailable" as const };
  const visibleVideos = surface?.videos ?? [];
  const jsonLd = publisherHubJsonLd(articles, language);
  const copy = getPublisherHubCopy(language);
  const hubUrl = getPublisherHubPath(language);
  const videoLd = visibleVideos.map((video) => videoObjectJsonLd(video, hubUrl)).filter(Boolean);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      {videoLd.map((item, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(item) }} />
      ))}
      <PublisherArtigosHub
        articles={articles}
        language={language}
        pageLocale={pageLocale}
        copy={copy}
        notice={notice}
        portal={{
          videos: visibleVideos,
          banner: surface?.banner ?? null,
          bannerOff: !surface || surface.bannerOff,
          blocks: surface?.blocks ?? [],
          loboHref: dedicatedLoboChannel(language),
        }}
      />
    </>
  );
}

export async function createPublisherSlugMetadata(language: string, pageLocale: Locale, slug: string): Promise<Metadata> {
  const { article, unavailable } = await getRouteArticle(language, slug);
  if (article) return publisherArticleMetadata(article);
  if (unavailable && !archiveArticle(pageLocale, slug)) {
    return { title: getPublisherHubCopy(language).title, robots: { index: false, follow: true } };
  }
  if (getPost(pageLocale, slug)) return createInsightPostMetadata(pageLocale, slug);
  return { title: "Artigo não encontrado" };
}

export async function staticParamsForPublisherAndLegacy(language: string, pageLocale: Locale) {
  const [publisher, legacy] = await Promise.all([getPublishedArticles(language, 500), Promise.resolve(getPostsByLocale(pageLocale))]);
  const slugs = new Set<string>([...publisher.map((a) => a.slug), ...legacy.map((p) => p.slug)]);
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function PublisherArticleSlugPage({
  language,
  pageLocale,
  slug,
}: {
  language: string;
  pageLocale: Locale;
  slug: string;
}) {
  const { article, unavailable } = await getRouteArticle(language, slug);
  if (article) {
    void incrementArticleViews(article.id);
    const related = await getRelatedPublishedArticles(article);
    const jsonLd = publisherArticleJsonLd(article);
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publisherBreadcrumbJsonLd(article)) }} />
        <PublisherArticleView article={article} related={related} />
      </>
    );
  }

  if (unavailable) {
    unstable_noStore();
    if (archiveArticle(pageLocale, slug)) return <InsightPostPage pageLocale={pageLocale} slug={slug} contingencyArchive />;
    return <PublisherArtigosHub articles={[]} language={language} pageLocale={pageLocale} copy={getPublisherHubCopy(language)} notice={{ kind: "unavailable" }} />;
  }
  if (!getPost(pageLocale, slug)) notFound();
  return <InsightPostPage pageLocale={pageLocale} slug={slug} />;
}
