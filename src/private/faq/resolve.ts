import type { SupportedLocale } from "../../i18n/locales";
import { isSupportedLocale, SUPPORTED_LOCALES } from "../../i18n/locales";
import { ADDITIONAL_FAQ_LOCALES, loadFaqLocale } from "../../faq-locales/loader";
import { PRIVATE_FAQ_PT, type PrivateFaqItem } from "./catalog";
import { PRIVATE_FAQ_EN } from "./en";
import { PRIVATE_FAQ_ES } from "./es";

const PACKS: Partial<Record<SupportedLocale, { q: string; a: string }[]>> = {
  pt: PRIVATE_FAQ_PT,
  en: PRIVATE_FAQ_EN,
  es: PRIVATE_FAQ_ES,
};

export function privateFaqBaseItems(locale: string): { items: PrivateFaqItem[]; answerLocale: SupportedLocale } {
  const requested = isSupportedLocale(locale) ? locale : "en";
  const pack = PACKS[requested];
  const answerLocale: SupportedLocale = pack ? requested : "en";
  const text = pack ?? PRIVATE_FAQ_EN;
  const items = PRIVATE_FAQ_PT.map((item, index) => ({
    ...item,
    q: text[index]?.q ?? item.q,
    a: text[index]?.a ?? item.a,
  }));
  return { items, answerLocale };
}

export async function privateFaqItems(locale: string): Promise<{ items: PrivateFaqItem[]; answerLocale: SupportedLocale }> {
  if (!isSupportedLocale(locale) || PACKS[locale]) return privateFaqBaseItems(locale);
  const text = (await loadFaqLocale(locale))?.PRIVATE;
  if (text?.length !== PRIVATE_FAQ_PT.length) return privateFaqBaseItems(locale);
  return {
    answerLocale: locale,
    items: PRIVATE_FAQ_PT.map((item, index) => ({ ...item, ...text[index] })),
  };
}

export const PRIVATE_FAQ_ANSWER_LOCALES: SupportedLocale[] = SUPPORTED_LOCALES.filter(
  (locale) => Boolean(PACKS[locale]) || ADDITIONAL_FAQ_LOCALES.includes(locale),
);
