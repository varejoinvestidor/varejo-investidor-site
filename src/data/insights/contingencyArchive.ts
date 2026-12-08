// Server side only: don't bundle the full multilingual archive in the client.
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { getPostsByLocale } from "../insightsContent";
import { editorialPosts, recordToPost } from "./registry";
import { archiveLabels } from "./archiveLabels";
export { archiveLabels } from "./archiveLabels";
import type { InsightArticleRecord, InsightPost } from "./types";
import { archiveTranslations } from "./contingencyTranslations.generated";

type TranslationPack = { records: InsightArticleRecord[] };
const packs = archiveTranslations as unknown as Record<string, TranslationPack | undefined>;

function existingSlug(locale: string, key: string, defaultSlug: string) {
  return getPostsByLocale(locale).find(item => item.locale === locale && item.translationKey === key)?.slug ?? defaultSlug;
}

const slugByTranslationKey = new Map(editorialPosts.map(post => [post.slug, post.translationKey]));
const byLocale = new Map<string, InsightPost[]>();
export function archivePosts(locale: string): InsightPost[] {
  const cached = byLocale.get(locale);
  if (cached) return cached;
  const labels = archiveLabels(locale);
  const records = packs[locale]?.records ?? [];
  const base = locale === "pt" ? editorialPosts : records.map(recordToPost);
  const posts = base.map(post => ({
    ...post,
    slug: existingSlug(locale, post.translationKey, post.slug),
    readingTime: labels.minutes.replace("{n}", new Intl.NumberFormat(locale).format(Number(post.readingTime.match(/^\d+/)?.[0] ?? "4"))),
    relatedPosts: post.relatedPosts.map(slug => existingSlug(locale, slugByTranslationKey.get(slug) ?? "", slug)),
  }));
  byLocale.set(locale, posts);
  return posts;
}

export function allArchivePosts() {
  return SUPPORTED_LOCALES.flatMap(archivePosts);
}
