import type { SupportedLocale } from "../../i18n/locales";
import { isSupportedLocale } from "../../i18n/locales";
import { PRIVATE_FAQ_PT, type PrivateFaqItem } from "./catalog";
import { PRIVATE_FAQ_EN } from "./en";
import { PRIVATE_FAQ_ES } from "./es";

const PACKS: Partial<Record<SupportedLocale, { q: string; a: string }[]>> = {
  pt: PRIVATE_FAQ_PT,
  en: PRIVATE_FAQ_EN,
  es: PRIVATE_FAQ_ES,
};

export function privateFaqItems(locale: string): { items: PrivateFaqItem[]; answerLocale: SupportedLocale } {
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

export const PRIVATE_FAQ_ANSWER_LOCALES: SupportedLocale[] = ["pt", "en", "es"];
