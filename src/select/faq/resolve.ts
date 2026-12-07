import type { SupportedLocale } from "../../i18n/locales";
import { isSupportedLocale, SUPPORTED_LOCALES } from "../../i18n/locales";
import { ADDITIONAL_FAQ_LOCALES, loadFaqLocale } from "../../faq-locales/loader";
import { SELECT_FAQ_PT, type SelectFaqItem } from "./catalog";
import { SELECT_FAQ_EN } from "./en";
import { SELECT_FAQ_ES } from "./es";

const PACKS: Partial<Record<SupportedLocale, { q: string; a: string }[]>> = {
  pt: SELECT_FAQ_PT,
  en: SELECT_FAQ_EN,
  es: SELECT_FAQ_ES,
};

export function selectFaqBaseItems(locale: string): { items: SelectFaqItem[]; answerLocale: SupportedLocale } {
  const requested = isSupportedLocale(locale) ? locale : "en";
  const pack = PACKS[requested];
  const answerLocale: SupportedLocale = pack ? requested : "en";
  const text = pack ?? SELECT_FAQ_EN;
  const items = SELECT_FAQ_PT.map((item, index) => ({
    ...item,
    q: text[index]?.q ?? item.q,
    a: text[index]?.a ?? item.a,
  }));
  return { items, answerLocale };
}

export async function selectFaqItems(locale: string): Promise<{ items: SelectFaqItem[]; answerLocale: SupportedLocale }> {
  if (!isSupportedLocale(locale) || PACKS[locale]) return selectFaqBaseItems(locale);
  const text = (await loadFaqLocale(locale))?.SELECT;
  if (text?.length !== SELECT_FAQ_PT.length) return selectFaqBaseItems(locale);
  return {
    answerLocale: locale,
    items: SELECT_FAQ_PT.map((item, index) => ({ ...item, ...text[index] })),
  };
}

export const SELECT_FAQ_ANSWER_LOCALES: SupportedLocale[] = SUPPORTED_LOCALES.filter(
  (locale) => Boolean(PACKS[locale]) || ADDITIONAL_FAQ_LOCALES.includes(locale),
);
