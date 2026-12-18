import { isVerifiedWebsiteLocaleRoute } from "./websiteLocaleRoutes";

export const SUPPORTED_LOCALES = [
  "pt",
  "en",
  "es",
  "fr",
  "de",
  "it",
  "ar",
  "fa",
  "hi",
  "ur",
  "bn",
  "tr",
  "ru",
  "id",
  "vi",
  "th",
  "tl",
  "zh",
  "ja",
  "ko",
  "pl",
  "he",
  "uk",
  "ms",
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export type Locale = string;

export const LIMITED_WEBSITE_LOCALES = ["uk", "ms"] as const;
export type LimitedWebsiteLocale = (typeof LIMITED_WEBSITE_LOCALES)[number];
export type EstablishedLocale = Exclude<SupportedLocale, LimitedWebsiteLocale>;

export const ESTABLISHED_LOCALES = SUPPORTED_LOCALES.filter(
  (locale): locale is EstablishedLocale => !isLimitedWebsiteLocale(locale),
);

/** Internal compatibility only; rollout routing never labels these English pages as UK/MS. */
export function withEstablishedLocaleCopy<T>(copy: Record<EstablishedLocale, T>): Record<SupportedLocale, T> {
  return { ...copy, uk: copy.en, ms: copy.en };
}

export function establishedLocaleForContent(locale: string | null | undefined): EstablishedLocale {
  return isSupportedLocale(locale) && !isLimitedWebsiteLocale(locale) ? locale : "en";
}

export function isLimitedWebsiteLocale(locale: string | null | undefined): locale is LimitedWebsiteLocale {
  return locale === "uk" || locale === "ms";
}

// Index only pages with matching copy; individual article alternates come from published translations.
export function isLimitedWebsitePath(pathname: string, locale: LimitedWebsiteLocale) {
  return isVerifiedWebsiteLocaleRoute(locale, pathname);
}


export const DEFAULT_LOCALE: SupportedLocale = "en";
export const RTL_LOCALES = ["ar", "fa", "ur", "he"] as const satisfies readonly SupportedLocale[];

export function isSupportedLocale(value: string | null | undefined): value is SupportedLocale {
  return Boolean(value && SUPPORTED_LOCALES.includes(value as SupportedLocale));
}

export function isRtlLocale(locale: Locale) {
  return RTL_LOCALES.includes(locale as (typeof RTL_LOCALES)[number]);
}

export function localeToHtmlLang(locale: Locale) {
  if (locale === "pt") return "pt-BR";
  if (locale === "zh") return "zh-CN";
  if (locale === "he") return "he";
  return locale;
}
