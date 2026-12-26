import { isSupportedLocale } from "../../i18n/locales";
import { languageTag } from "../../seo/localizedSearch";
import { getPublisherArticlePath } from "./paths";

export type PublishedTranslation = { language: string; slug: string; published_at: string | null; status: string };
const safeSlug = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]{0,239}$/u;

/** Only verified public siblings from the same database translation group.
 * No guessed slug, fallback hub, draft, future publication or ambiguous locale.
 */
export function publishedTranslationAlternates(
  rows: readonly PublishedTranslation[],
  self: { language: string; slug: string },
  nowMs = Date.now(),
): Record<string, string> | undefined {
  const byLanguage = new Map<string, PublishedTranslation>();
  const ambiguous = new Set<string>();
  for (const row of rows) {
    if (!isSupportedLocale(row.language) || row.status !== "published" || !row.published_at ||
        !Number.isFinite(Date.parse(row.published_at)) || Date.parse(row.published_at) > nowMs ||
        !safeSlug.test(row.slug)) continue;
    if (byLanguage.has(row.language)) ambiguous.add(row.language);
    else byLanguage.set(row.language, row);
  }
  for (const language of ambiguous) byLanguage.delete(language);
  if (byLanguage.get(self.language)?.slug !== self.slug || byLanguage.size < 2) return undefined;
  const paths: Record<string, string> = {};
  for (const row of byLanguage.values()) {
    if (isSupportedLocale(row.language)) paths[languageTag(row.language)] = getPublisherArticlePath(row.language, row.slug);
  }
  if (paths["pt-BR"]) paths["x-default"] = paths["pt-BR"];
  return paths;
}
