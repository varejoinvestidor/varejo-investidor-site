import { privateTerms } from "../terms";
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

function termsItems(items: PrivateFaqItem[], locale: SupportedLocale): PrivateFaqItem[] {
  const terms = privateTerms(locale);
  return items.map((item) => {
    if (item.slug === "patrimonio-minimo") return { ...item, q: terms.minimum, a: terms.minimumSummary };
    if (item.slug === "remuneracao") {
      const [management, performance] = terms.fees;
      return {
        ...item,
        q: terms.title,
        a: `${management[0]}: ${management[1]}. ${performance[0]}: ${performance[1]}. ${performance[2]} ${terms.custody}`,
      };
    }
    return item;
  });
}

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
  return { items: termsItems(items, requested), answerLocale };
}

export async function privateFaqItems(locale: string): Promise<{ items: PrivateFaqItem[]; answerLocale: SupportedLocale }> {
  if (!isSupportedLocale(locale) || PACKS[locale]) return privateFaqBaseItems(locale);
  const text = (await loadFaqLocale(locale))?.PRIVATE;
  if (text?.length !== PRIVATE_FAQ_PT.length) return privateFaqBaseItems(locale);
  return {
    answerLocale: locale,
    items: termsItems(PRIVATE_FAQ_PT.map((item, index) => ({ ...item, ...text[index] })), locale),
  };
}

export const PRIVATE_FAQ_ANSWER_LOCALES: SupportedLocale[] = SUPPORTED_LOCALES.filter(
  (locale) => Boolean(PACKS[locale]) || ADDITIONAL_FAQ_LOCALES.includes(locale),
);
