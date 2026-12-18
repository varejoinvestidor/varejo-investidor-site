import { isSupportedLocale, type SupportedLocale } from "../i18n/locales";

const variants = {
  pt: "pt_BR", en: "en_US", es: "es_ES", fr: "fr_FR", de: "de_DE", it: "it_IT",
  ar: "ar_SA", fa: "fa_IR", hi: "hi_IN", ur: "ur_PK", bn: "bn_BD", tr: "tr_TR",
  ru: "ru_RU", id: "id_ID", vi: "vi_VN", th: "th_TH", tl: "tl_PH", zh: "zh_CN",
  uk: "uk_UA", ms: "ms_MY",
  ja: "ja_JP", ko: "ko_KR", pl: "pl_PL", he: "he_IL",
} satisfies Record<SupportedLocale, string>;

export function shareLocale(locale: string) {
  const key = locale === "fil" ? "tl" : locale;
  return isSupportedLocale(key) ? variants[key] : variants.pt;
}
