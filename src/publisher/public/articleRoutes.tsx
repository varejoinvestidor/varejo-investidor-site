import { cache, Suspense } from "react";
import { unstable_noStore } from "next/cache";
import { serializeJsonLd } from "../../security/serializeJsonLd";
import type { Metadata } from "next";
import { isLimitedWebsiteLocale } from "../../i18n/locales";
import { notFound } from "next/navigation";
import { PublisherArtigosHub } from "../../components/publisher/PublisherArtigosHub";
import { PublisherArticleViewCounter } from "../../components/publisher/PublisherArticleViewCounter";
import { renderArticleCountryMap } from "../../components/publisher/ArticleCountryMap";
import { PublisherArticleView, PublisherArticleAuthorCard, PublisherArticleAuthorAvatar, PublisherArticleRelatedSection } from "../../components/publisher/PublisherArticleView";
import { InsightPostPage } from "../../components/InsightPostPage";
import type { Locale } from "../../i18n";
import { getPost, getPostsByLocale, getInsightsPath, getCategoryLabel } from "../../data/insightsContent";
import { archiveLabels, archivePosts } from "../../data/insights/contingencyArchive";
import { localeToHtmlLang, SUPPORTED_LOCALES } from "../../i18n/locales";
import { prioritizeFixedLocalArticles } from "./fixedLocalArticles";
import { emptyArticleVideos, hasArticleVideo, primaryVideoId } from "../types/video";
import type { PublicArticleSummary } from "./types";
import { toHubArticle } from "./hub-projection";
import { createInsightPostMetadata } from "../../data/insightsMetadata";
import { getPublisherHubCopy } from "./hubCopy";
import {
  getCachedPublishedArticle,
  getPublishedArticleAuthorPresentation,
  getPublishedArticleAlternates,
  getPublishedArticleIndex,
  getPublicArticleCatalog,
  getRelatedPublishedArticles,
} from "./queries";
import { getPublisherHubPath } from "./paths";
import { publisherArticleJsonLd, publisherArticleMetadata, publisherBreadcrumbJsonLd, publisherHubJsonLd, publisherHubMetadataForLocale } from "./metadata";
import { dedicatedLoboChannel, loadPortalSurface } from "../portal/queries";
import { editorialExampleCatalog } from "./editorialExampleCatalog";
import { videoObjectJsonLd } from "../portal/playback";
import { buildPortalFeed, PORTAL_FEED_PAGE_SIZE } from "../portal/feed";


const getRouteArticle = cache(async (language: string, slug: string) => {
  try {
    return { article: await getCachedPublishedArticle(slug, language), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

function publicArchive(pageLocale: Locale) {
  const today = new Date().toISOString().slice(0, 10);
  return archivePosts(pageLocale).filter((post) => post.status === "published" && post.date <= today);
}

function archivedSummaries(pageLocale: Locale): PublicArticleSummary[] {
  return publicArchive(pageLocale).map((post) => ({
    id: `archive:${post.slug}`, language: pageLocale, slug: post.slug, title: post.title, subtitle: post.subtitle,
    excerpt: post.description, cover_image: post.image, published_at: post.date, updated_at: post.dateModified,
    featured: Boolean(post.featured), readingMinutes: Number.parseInt(post.readingTime, 10) || 0,
    category_id: null, category_slug: post.category, category_name: getCategoryLabel(pageLocale, post.category),
    author_name: post.author, seo_title: post.seoTitle, seo_description: post.seoDescription, videos: emptyArticleVideos(),
  }));
}

function archiveArticle(pageLocale: Locale, slug: string) {
  return publicArchive(pageLocale).find((post) => post.slug === slug);
}

function archiveAlternates(key: string) {
  return Object.fromEntries(SUPPORTED_LOCALES.flatMap(locale => {
    const post = publicArchive(locale).find(item => item.translationKey === key);
    return post ? [[localeToHtmlLang(locale), getInsightsPath(locale, post.slug)]] : [];
  }));
}

function relatedCard({ slug, title, description, image, imageAlt, category }: ReturnType<typeof publicArchive>[number]) {
  return { slug, title, description, image, imageAlt, category };
}

function archiveArticleView(pageLocale: Locale, slug: string) {
  const post = archiveArticle(pageLocale, slug);
  if (!post) return null;
  const articles = publicArchive(pageLocale);
  const related = post.relatedPosts.flatMap(slug => articles.find(item => item.slug === slug) ?? []).map(relatedCard);
  return <InsightPostPage pageLocale={pageLocale} post={post} related={related} archiveCopy={archiveLabels(pageLocale)} archiveLanguages={archiveAlternates(post.translationKey)} />;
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
  const [catalog,optionalSurface] = await Promise.all([getPublicArticleCatalog(language),isLimitedWebsiteLocale(language)?Promise.resolve(null):loadPortalSurface(language)]);
  const surface = catalog.status === "current" ? optionalSurface : null;
  if (catalog.status !== "current") unstable_noStore();
  const limited = isLimitedWebsiteLocale(language);
  const archive = limited ? archivedSummaries(pageLocale) : [];
  const articles = limited
    ? prioritizeFixedLocalArticles(language, archive, catalog.articles)
    : catalog.articles;
  const notice = catalog.status === "current" ? (limited ? { kind: "limited" as const } : undefined)
    : catalog.status === "snapshot" ? { kind: "snapshot" as const, capturedAt: catalog.capturedAt }
    : { kind: "unavailable" as const, archive: articles.length > 0 };
  const visibleVideos = surface?.videos ?? [];
  const jsonLd = publisherHubJsonLd(articles, language);
  const copy = getPublisherHubCopy(language);
  const hubUrl = getPublisherHubPath(language);
  const videoLd = surface?.blocks.includes("videos")
    ? buildPortalFeed({ articles, visible: PORTAL_FEED_PAGE_SIZE, pins: visibleVideos, gallery: surface.gallery, language, positions: surface.feedPositions })
        .flatMap(entry => entry.kind === "video" ? [videoObjectJsonLd(entry.video, hubUrl)] : []).filter(Boolean)
    : [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      {videoLd.map((item, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(item) }} />
      ))}
      <PublisherArtigosHub
        articles={articles.map(toHubArticle)}
        language={language}
        pageLocale={pageLocale}
        copy={copy}
        notice={notice}
        portal={{
          videos: visibleVideos,
          gallery: surface?.gallery ?? [],
          banner: surface?.banner ?? null,
          bannerOff: !surface || surface.bannerOff,
          blocks: surface?.blocks ?? [],
          feedPositions: surface?.feedPositions,
          playbackPolicy: surface?.playbackPolicy,
          loboHref: isLimitedWebsiteLocale(language) ? null : dedicatedLoboChannel(language),
        }}
      />
    </>
  );
}

// App Router / Vercel can supply a percent-encoded Unicode path parameter.
// Decode a single validated slug segment before sharing the request/data cache.
function decodedArticleRouteSlug(slug: string): string | null {
  if (!slug.includes("%")) return slug;
  try {
    const decoded = decodeURIComponent(slug).normalize("NFC");
    return /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]{0,239}$/u.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export async function createPublisherSlugMetadata(language: string, pageLocale: Locale, routeSlug: string): Promise<Metadata> {
  const slug = decodedArticleRouteSlug(routeSlug);
  if (!slug) return { title: "Artigo não encontrado", robots: { index: false, follow: true } };
  const fixed = isLimitedWebsiteLocale(language) ? archiveArticle(pageLocale, slug) : null;
  if (fixed) return createInsightPostMetadata(pageLocale, slug, { post: fixed, alternates: archiveAlternates(fixed.translationKey) });
  const { article, unavailable } = await getRouteArticle(language, slug);
  if (article) return publisherArticleMetadata(article, await getPublishedArticleAlternates(article));
  const archived = archiveArticle(pageLocale, slug);
  if (archived) {
    return createInsightPostMetadata(pageLocale, slug, { post: archived, alternates: archiveAlternates(archived.translationKey) });
  }
  if (unavailable) {
    // Temporary outage is a server failure, never a directive to deindex a known URL.
    unstable_noStore();
    throw new Error("Publisher article temporarily unavailable");
  }
  if (getPost(pageLocale, slug)) return createInsightPostMetadata(pageLocale, slug);
  return { title: "Artigo não encontrado" };
}

export async function staticParamsForPublisherAndLegacy(language: string, pageLocale: Locale) {
  const [publisher, legacy] = await Promise.all([getPublishedArticleIndex(language), Promise.resolve(getPostsByLocale(pageLocale))]);
  const verified = isLimitedWebsiteLocale(language) ? publicArchive(pageLocale) : [];
  const slugs = new Set<string>([...publisher.map((a) => a.slug), ...legacy.map((p) => p.slug), ...verified.map((p) => p.slug)]);
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function PublisherArticleSlugPage({
  language,
  pageLocale,
  slug: routeSlug,
}: {
  language: string;
  pageLocale: Locale;
  slug: string;
}) {
  const slug = decodedArticleRouteSlug(routeSlug);
  if (!slug) notFound();
  if (isLimitedWebsiteLocale(language)) {
    const fixedView = archiveArticleView(pageLocale, slug);
    if (fixedView) return fixedView;
  }
  const { article, unavailable } = await getRouteArticle(language, slug);
  if (article) {
    const {internalAuthorId: _internalAuthorId, ...publicArticle} = article;
    const authorPresentation = getPublishedArticleAuthorPresentation(article);
    const related = getRelatedPublishedArticles(article);
    const jsonLd = publisherArticleJsonLd(article);
    const pilot = editorialExampleCatalog(article.language, article.slug, article.content, article.cover_image,
      hasArticleVideo(article.videos) ? primaryVideoId(article.videos) : null);
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publisherBreadcrumbJsonLd(article)) }} />
        <PublisherArticleViewCounter id={article.id} />
        <PublisherArticleView article={pilot ? { ...publicArticle,content:pilot.content } : publicArticle} bulk={pilot?.view}
          relatedSlot={<Suspense fallback={null}><DeferredRelated items={related} language={language} /></Suspense>}
          authorCardSlot={<Suspense fallback={null}><DeferredAuthorCard presentation={authorPresentation} language={language} /></Suspense>}
          authorAvatarSlot={<Suspense fallback={null}><DeferredAuthorAvatar presentation={authorPresentation} /></Suspense>}
          countryMap={pilot?.view.examples.length ? renderArticleCountryMap(article.language,article.slug) : undefined} />
      </>
    );
  }

  const archive = archiveArticleView(pageLocale, slug);
  if (archive) {
    if (unavailable) unstable_noStore();
    return archive;
  }
  if (unavailable) {
    unstable_noStore();
    throw new Error("Publisher article temporarily unavailable");
  }
  const legacy = getPost(pageLocale, slug);
  if (!legacy) {
    unstable_noStore();
    notFound();
  }
  const related = getPostsByLocale(pageLocale).filter(item => item.slug !== slug).slice(0, 3).map(relatedCard);
  return <InsightPostPage pageLocale={pageLocale} post={legacy} related={related} />;
}

async function DeferredRelated({items,language}:{items:Promise<PublicArticleSummary[]>;language:string}) {return <PublisherArticleRelatedSection items={await items} language={language} />;}
async function DeferredAuthorCard({presentation,language}:{presentation:ReturnType<typeof getPublishedArticleAuthorPresentation>;language:string}) {return <PublisherArticleAuthorCard presentation={await presentation} language={language} />;}
async function DeferredAuthorAvatar({presentation}:{presentation:ReturnType<typeof getPublishedArticleAuthorPresentation>}) {return <PublisherArticleAuthorAvatar presentation={await presentation} />;}
