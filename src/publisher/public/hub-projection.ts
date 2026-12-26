import type { PublicArticleSummary } from "./types";

/** Fields actually consumed by the local search, filters, cards and stable portal feed. */
export type HubArticle = Pick<PublicArticleSummary,
  "id" | "slug" | "title" | "subtitle" | "excerpt" | "cover_image" | "published_at" | "category_name" | "readingMinutes" | "videos">;

export function toHubArticle(article: PublicArticleSummary): HubArticle {
  const { id, slug, title, subtitle, excerpt, cover_image, published_at, category_name, readingMinutes, videos } = article;
  return { id, slug, title, subtitle, excerpt, cover_image, published_at, category_name, readingMinutes, videos };
}
