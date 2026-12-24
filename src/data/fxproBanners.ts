import { isSupportedLocale, type SupportedLocale } from "../i18n/locales";

export const FXPRO_CDN_PATTERN =
  "https://fxpro-cdn.cloud/repo/marketing-portal-direct/banners/mclaren-orange-{idioma}-fscm-1324x150.png";

/** Artes oficiais confirmadas na CDN em 24 de dezembro de 2026. */
export const FXPRO_CDN_AVAILABLE = ["pt", "en", "es", "ar", "tr", "ru", "id", "th", "zh"] as const;

const available = new Set<string>(FXPRO_CDN_AVAILABLE);

export function fxproBannerLocale(language: string): SupportedLocale {
  const base = language.split("-")[0]?.toLowerCase() ?? "en";
  if (base === "fil") return "tl";
  return isSupportedLocale(base) ? base : "en";
}

export function fxproOfficialArtAvailable(language: string): boolean {
  return available.has(fxproBannerLocale(language));
}

export function fxproBannerArtLocale(language: string): SupportedLocale {
  const locale = fxproBannerLocale(language);
  return available.has(locale) ? locale : "en";
}

export function fxproBannerSrc(language: string): string {
  return FXPRO_CDN_PATTERN.replace("{idioma}", fxproBannerArtLocale(language));
}
