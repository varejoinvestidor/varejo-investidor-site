import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteSiteUrl } from "../config/site";
import type { Locale } from "../i18n";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  isLimitedWebsiteLocale,
  isLimitedWebsitePath,
  isSupportedLocale,
  type SupportedLocale,
} from "../i18n/locales";
import { languageTag, resourceSearchLocales, searchAlternates } from "../seo/localizedSearch";
import { pageSeoCopy } from "../seo/pageSeo";
import { newPlatformLocaleCopy } from "./newPlatformLocaleCopy";
import { publicPreviewCopy } from "../seo/publicPreviewCopy";
import { platformPreviewDescription } from "../seo/platformPreview";
import { shareLocale } from "../seo/shareLocale";
import { sharedNavigationCopy } from "../i18n/sharedNavigationCopy";
import { wealthPageSeo } from "../seo/wealthPageSeo";
import { socialImage } from "../seo/socialImage";
import { resourcePageSeo } from "../seo/resourcePageSeo";
import { eliteReportPaths, getEliteReportLocale } from "./eliteReportPaths";
import { getPlatformPath, indexablePlatformLocales, platformSlugs, type PlatformSlug } from "./platformContent";
import { localizedPath } from "../i18n/routing";
import { getPlatformContent } from "./platformContent";
import { getPlatformEditorial } from "../components/platforms/platformEditorial";

export const SITE_LANGUAGE_ALTERNATES: Record<string, string> = {
  "x-default": "/en",
  "pt-BR": "/",
  en: "/en",
  es: "/es",
  fr: "/fr",
  de: "/de",
  it: "/it",
  ar: "/ar",
  fa: "/fa",
  hi: "/hi",
  ur: "/ur",
  bn: "/bn",
  tr: "/tr",
  ru: "/ru",
  id: "/id",
  vi: "/vi",
  th: "/th",
  fil: "/fil",
  zh: "/zh",
  ja: "/ja",
  ko: "/ko",
  pl: "/pl",
  he: "/he",
  uk: "/uk",
  ms: "/ms",
};

const hreflangKey = languageTag;

export function buildHreflangMap(pathname: string): Record<string, string> {
  const normalized = pathname === "/home" ? "/" : pathname;
  const languages: Record<string, string> = {
    "x-default": localizedPath(normalized, DEFAULT_LOCALE),
  };

  for (const locale of SUPPORTED_LOCALES) {
    const publicPath = localizedPath(normalized, "pt");
    if (isLimitedWebsiteLocale(locale) && !isLimitedWebsitePath(publicPath, locale)) continue;
    languages[hreflangKey(locale)] = localizedPath(normalized, locale);
  }

  return languages;
}

function explicitAlternates(pathname: string, locale: Locale): { canonical: string; languages: Record<string, string> } | undefined {
  const publicPath = localizedPath(pathname, "pt");
  const resourceLocales = resourceSearchLocales[publicPath];
  if (resourceLocales) {
    // There are actual PT+EN editorial bodies for this allowlist, unlike generated chrome variants.
    const canonicalLocale = resourceLocales.includes("en") && locale !== "pt" ? "en" : "pt";
    return {
      canonical: localizedPath(publicPath, canonicalLocale),
      languages: resourceLocales.length > 1 ? searchAlternates(publicPath, resourceLocales) : {},
    };
  }
  if (publicPath === "/idioma" || publicPath === "/canais-whatsapp") {
    return { canonical: publicPath, languages: {} };
  }
  const reportLocale = getEliteReportLocale(pathname);
  if (reportLocale) {
    return {
      canonical: eliteReportPaths[reportLocale],
      languages: {
        "x-default": eliteReportPaths.pt,
        ...Object.fromEntries(SUPPORTED_LOCALES.filter((lang) => Boolean(eliteReportPaths[lang])).map((lang) => [hreflangKey(lang), eliteReportPaths[lang]])),
      },
    };
  }

  const match = pathname.match(/^\/(?:[a-z]{2,3}\/)?(?:plataformas|platforms)\/([^/]+)$/);
  if (match && platformSlugs.includes(match[1] as PlatformSlug)) {
    const slug = match[1] as PlatformSlug;
    return {
      canonical: getPlatformPath(isSupportedLocale(locale) && indexablePlatformLocales.includes(locale) ? locale : "en", slug),
      languages: {
        "x-default": getPlatformPath("en", slug),
        ...Object.fromEntries(indexablePlatformLocales.map((lang) => [hreflangKey(lang), getPlatformPath(lang, slug)])),
      },
    };
  }
}

export function buildPageMetadata(pathname: string, locale: Locale, overrides?: Partial<Metadata>): Metadata {
  if (pathname === "/sucesso" || pathname === "/cancelado") {
    return {
      title: pathname === "/sucesso" ? "Checkout confirmado | Varejo Investidor" : "Checkout cancelado | Varejo Investidor",
      robots: { index: false, follow: false },
    };
  }

  const safeLocale = getEliteReportLocale(pathname) ?? (isSupportedLocale(locale) ? locale : DEFAULT_LOCALE);
  const alternates = explicitAlternates(pathname, safeLocale);
  const canonicalPath = alternates?.canonical ?? localizedPath(pathname === "/home" ? "/" : pathname, safeLocale);
  const publicUrl = getEliteReportLocale(pathname) ? eliteReportPaths[safeLocale] : localizedPath(pathname, safeLocale);

  const publicPath = getEliteReportLocale(pathname) ? "/relatorio-elite" : localizedPath(pathname, "pt");
  const platformSlug = publicPath.match(/^\/(?:plataformas|platforms)\/([^/]+)$/)?.[1];
  const platform = platformSlug ? getPlatformContent(safeLocale, platformSlug) : null;
  const gate = publicPath === "/idioma" ? sharedNavigationCopy[safeLocale] : null;
  const editorial = platform ? getPlatformEditorial(safeLocale) : null;
  const copy = platform && editorial
    ? safeLocale === "uk" || safeLocale === "ms"
      ? { title: `${platform.title} | Varejo Investidor`, description: platform.metaDescription }
      : { title: `${platform.label} | Varejo Investidor`, description:
      platform.slug === "metatrader-5" && indexablePlatformLocales.includes(safeLocale)
        ? platform.metaDescription
        : editorial.copyLocale === safeLocale
          ? editorial.copy.cards[platform.slug].use
          : `${platform.label}: ${platformPreviewDescription(platform.slug, safeLocale)}` }
    : publicPath === "/plataformas" && (safeLocale === "uk" || safeLocale === "ms") ? newPlatformLocaleCopy[safeLocale].seo.hub
    : gate ? { title: `${gate.changeLanguage} | ${SITE_NAME}`, description: gate.allLanguages }
    : wealthPageSeo(publicPath, safeLocale) ?? publicPreviewCopy(publicPath, safeLocale) ??
      resourcePageSeo(publicPath, safeLocale) ?? pageSeoCopy(pathname, safeLocale) ?? publicPreviewCopy("/", safeLocale);
  const title = (typeof overrides?.title === "string" ? overrides.title : copy?.title) ?? SITE_NAME;
  const description = overrides?.description ?? copy?.description ?? SITE_DESCRIPTION;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: alternates ?? { canonical: canonicalPath, languages: buildHreflangMap(pathname) },
    openGraph: {
      title,
      description,
      type: "website",
      locale: shareLocale(safeLocale),
      siteName: SITE_NAME,
      url: absoluteSiteUrl(publicUrl),
      images: [socialImage()],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage().url],
    },
    ...overrides,
  };
}
