import type { ArticleBanner } from "../types/banner";
import type { ArticleVideos } from "../types/video";

export type PublicArticleSummary = {
  id: string;
  language: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  cover_image: string | null;
  published_at: string;
  updated_at: string;
  featured: boolean;
  readingMinutes: number;
  category_id: string | null;
  category_slug: string | null;
  category_name: string | null;
  author_name: string | null;
  seo_title: string | null;
  seo_description: string | null;
  videos: ArticleVideos;
};

export type PublicArticleDetail = PublicArticleSummary & {
  translation_group_id?: string | null;
  author_avatar_url?: string;
  author_card?: { name: string; description?: string };
  content: Record<string, unknown>;
  references_text: string | null;
  sources: { label: string; url: string }[];
  banners: ArticleBanner[];
};
