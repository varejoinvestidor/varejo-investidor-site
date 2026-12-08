import type { Metadata } from "next";
import type { Locale } from "../../i18n";
import { absoluteSiteUrl, SITE_NAME } from "../../config/site";
import { socialImage } from "../../seo/socialImage";
import { getPublisherHubCopy } from "./hubCopy";
import type { PublicArticleDetail, PublicArticleSummary } from "./types";
import { getPublisherHubPath } from "./paths";
import { publisherArticleUrl } from "./queries";

export function publisherHubMetadata(): Metadata {
  return publisherHubMetadataForLocale("pt", "pt", "/artigos");
}

export function publisherHubMetadataForLocale(language: string, _pageLocale: Locale, hubPath?: string): Metadata {
  const copy = getPublisherHubCopy(language);
  const url = absoluteSiteUrl(hubPath ?? getPublisherHubPath(language));
  return {
    title: `${copy.title} | ${SITE_NAME}`,
    description: copy.subtitle,
    alternates: { canonical: url },
    openGraph: {
      title: `${copy.title} | ${SITE_NAME}`,
      description: copy.subtitle,
      url,
      type: "website",
      siteName: SITE_NAME,
      images: [socialImage()],
    },
  };
}

export function publisherArticleMetadata(article: PublicArticleDetail): Metadata {
  const title = article.seo_title || article.title;
  const description = article.seo_description || article.excerpt || article.subtitle;
  const url = publisherArticleUrl(article.slug, article.language);
  const images = article.cover_image ? [{ url: article.cover_image, alt: article.title }] : [socialImage()];

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      authors: [article.author_name ?? SITE_NAME],
      images,
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map(({ url }) => url),
    },
  };
}

export function publisherArticleJsonLd(article: PublicArticleDetail) {
  const url = publisherArticleUrl(article.slug, article.language);
  const authorName = article.author_name?.trim();
  const author =
    authorName && authorName !== SITE_NAME
      ? { "@type": "Person", name: authorName }
      : { "@type": "Organization", name: SITE_NAME };

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seo_description || article.excerpt,
    inLanguage: article.language,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author,
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteSiteUrl("/") },
    image: article.cover_image ? [article.cover_image] : undefined,
    mainEntityOfPage: url,
    url,
  };
}

export function publisherBreadcrumbJsonLd(article: PublicArticleDetail) {
  const hub = absoluteSiteUrl(getPublisherHubPath(article.language));
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteSiteUrl("/") },
      { "@type": "ListItem", position: 2, name: getPublisherHubCopy(article.language).title, item: hub },
      { "@type": "ListItem", position: 3, name: article.title, item: publisherArticleUrl(article.slug, article.language) },
    ],
  };
}

export function publisherHubJsonLd(articles: PublicArticleSummary[], language = "pt") {
  const copy = getPublisherHubCopy(language);
  const hubUrl = absoluteSiteUrl(getPublisherHubPath(language));
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: copy.title,
    description: copy.subtitle,
    url: hubUrl,
    inLanguage: language,
    blogPost: articles.slice(0, 12).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: publisherArticleUrl(post.slug, post.language),
      datePublished: post.published_at,
      dateModified: post.updated_at,
    })),
  };
}
