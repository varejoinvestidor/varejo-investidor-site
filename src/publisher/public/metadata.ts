import type { Metadata } from "next";
import type { Locale } from "../../i18n";
import { absoluteSiteUrl, SITE_NAME } from "../../config/site";
import { shareLocale } from "../../seo/shareLocale";
import { socialImage } from "../../seo/socialImage";
import { searchAlternates } from "../../seo/localizedSearch";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { getPublisherHubCopy } from "./hubCopy";
import type { PublicArticleDetail, PublicArticleSummary } from "./types";
import { getPublisherHubPath } from "./paths";
import { publisherArticleUrl } from "./queries";

export function publisherHubMetadata(): Metadata {
  return publisherHubMetadataForLocale("pt", "pt", "/artigos");
}

export function publisherHubMetadataForLocale(language: string, pageLocale: Locale, hubPath?: string): Metadata {
  const copy = getPublisherHubCopy(language);
  const url = absoluteSiteUrl(hubPath ?? getPublisherHubPath(language));
  return {
    title: `${copy.title} | ${SITE_NAME}`,
    description: copy.subtitle,
    alternates: { canonical: url, languages: searchAlternates("/artigos", SUPPORTED_LOCALES) },
    openGraph: {
      title: `${copy.title} | ${SITE_NAME}`,
      description: copy.subtitle,
      url,
      type: "website",
      locale: shareLocale(pageLocale),
      siteName: SITE_NAME,
      images: [socialImage()],
    },
    twitter: { card: "summary_large_image", title: `${copy.title} | ${SITE_NAME}`, description: copy.subtitle, images: [socialImage().url] },
  };
}

function articleShareExcerpt(content: Record<string, unknown>): string {
  const fragments: string[] = [];
  let length = 0;
  function visit(value: unknown, depth: number) {
    if (!value || typeof value !== "object" || depth > 24 || length >= 210) return;
    const node = value as { type?: string; text?: string; content?: unknown[] };
    if (node.type === "text" && typeof node.text === "string") {
      const piece = node.text.trim().slice(0, 210 - length);
      if (piece) { fragments.push(piece); length += piece.length + 1; }
    }
    if (Array.isArray(node.content)) for (const child of node.content) {
      visit(child, depth + 1);
      if (length >= 210) break;
    }
  }
  visit(content, 0);
  const paragraph = fragments.join(" ").replace(/\s+/g, " ").trim();
  return paragraph.length <= 185 ? paragraph : paragraph.slice(0, 185).replace(/\s+\S*$/, "") + "…";
}

export function publisherArticleMetadata(article: PublicArticleDetail, languages?: Record<string, string>): Metadata {
  const title = article.seo_title || article.title;
  const description = [article.seo_description, article.excerpt, article.subtitle].find((text) => Boolean(text?.trim()))?.trim() || articleShareExcerpt(article.content) || article.title;
  const url = publisherArticleUrl(article.slug, article.language);
  const images = article.cover_image ? [{ url: article.cover_image, alt: article.title }] : [socialImage()];

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      locale: shareLocale(article.language),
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
    inLanguage: article.language === "pt" ? "pt-BR" : article.language === "tl" ? "fil" : article.language,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author,
    publisher: { "@type": "Organization", "@id": absoluteSiteUrl("/#organization"), name: SITE_NAME, url: absoluteSiteUrl("/") },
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
