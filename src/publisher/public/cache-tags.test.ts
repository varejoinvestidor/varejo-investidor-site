import test from "node:test";
import assert from "node:assert/strict";
import { publicationTags,publisherArticleTag,publisherLanguageTag,publisherTranslationTag,PUBLISHER_SITEMAP_TAG,PUBLISHER_TRANSLATIONS_TAG } from "./cache-tags";
import { PUBLISHER_CATALOG_TAG } from "./catalog-cache-policy";
import { SUPPORTED_LOCALES } from "../../i18n/locales";

test("one edit invalidates only that locale, detail, translation group and sitemap",()=>{
 const tags=publicationTags([{language:"pt",slug:"artigo",translation_group_id:"test-group"}]);
 assert.deepEqual(new Set(tags),new Set([PUBLISHER_SITEMAP_TAG,publisherLanguageTag("pt"),publisherArticleTag("pt","artigo"),publisherTranslationTag("test-group")]));
 assert.ok(!tags.includes(PUBLISHER_CATALOG_TAG));assert.ok(!tags.includes(publisherLanguageTag("ja")));assert.ok(!tags.includes(publisherArticleTag("pt","other")));
});
test("24 translations batch deduplicates group/sitemap; safe tags for long RTL slugs",()=>{
 const rows=SUPPORTED_LOCALES.map(language=>({language,slug:"ا".repeat(240),translation_group_id:"test-group"}));
 const tags=publicationTags(rows);
 assert.equal(tags.length,50);assert.ok(tags.every(s=>s.length<256));assert.equal(tags.filter(t=>t===PUBLISHER_SITEMAP_TAG).length,1);
 assert.equal(publicationTags([]).length,0);
 assert.ok(publicationTags([{language:"ar",slug:"article"}]).includes(PUBLISHER_TRANSLATIONS_TAG));
});
