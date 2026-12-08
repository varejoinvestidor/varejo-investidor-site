import { localizedPath } from "../i18n/routing";
import { localeToHtmlLang, type SupportedLocale } from "../i18n/locales";

/** Only languages with a substantively translated primary body, not translated chrome. */
export const marketSearchLocales = ["pt", "en"] as const;
export const languageTag = (locale: SupportedLocale) => locale === "tl" ? "fil" : localeToHtmlLang(locale);

export function searchAlternates(path: string, locales: readonly SupportedLocale[], fallback: SupportedLocale = "pt") {
  return {
    "x-default": localizedPath(path, fallback),
    ...Object.fromEntries(locales.map((locale) => [languageTag(locale), localizedPath(path, locale)])),
  };
}

/** Explicit coverage to avoid signaling English fallback URLs as translated guides. */
export const resourceSearchLocales: Record<string, readonly SupportedLocale[]> = {
  "/plataformas": ["pt"], // platform detail pages have separate per-route verified locales
  "/ferramentas": ["pt"],
  "/ferramentas/calculadora-forex": ["pt"],
  "/ferramentas/calculadora-juros-compostos": ["pt"],
  "/ferramentas/raio-x-carteira-global": ["pt"],
  "/ferramentas/calendario-economico": ["pt"],
  "/ferramentas/painel-global": ["pt", "en"],
  "/ferramentas/ichimoku": ["pt", "en"],
};
