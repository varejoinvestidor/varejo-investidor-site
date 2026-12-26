import { createHash } from "node:crypto";
import { PUBLISHER_CATALOG_TAG } from "./catalog-cache-policy";

export const PUBLISHER_SITEMAP_TAG = "publisher-sitemap-v1";
export const PUBLISHER_TRANSLATIONS_TAG = "publisher-translation-groups-v1";
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
export const publisherLanguageTag = (language: string) => `publisher-lang:${digest(language)}`;
export const publisherArticleTag = (language: string, slug: string) => `publisher-article:${digest(JSON.stringify([language,slug]))}`;
export const publisherTranslationTag = (group: string) => `publisher-translation:${digest(group)}`;
export const publisherLanguageTags = (language: string) => [PUBLISHER_CATALOG_TAG, publisherLanguageTag(language)];
export const publisherArticleTags = (language: string, slug: string) => [PUBLISHER_CATALOG_TAG, publisherArticleTag(language,slug)];
export const publisherTranslationTags = (group: string) => [PUBLISHER_CATALOG_TAG,PUBLISHER_TRANSLATIONS_TAG,publisherTranslationTag(group)];
export function publicationTags(rows: readonly {language:string;slug:string;translation_group_id?:string|null}[]) {
  if (!rows.length) return [];
  return [...new Set([PUBLISHER_SITEMAP_TAG,...rows.flatMap(row => [publisherLanguageTag(row.language),publisherArticleTag(row.language,row.slug),row.translation_group_id ? publisherTranslationTag(row.translation_group_id) : PUBLISHER_TRANSLATIONS_TAG])])];
}
