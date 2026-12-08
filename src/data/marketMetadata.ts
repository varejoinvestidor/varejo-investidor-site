import type { Metadata } from "next";
import type { Locale } from "../i18n";
import { localizedPath } from "../i18n/routing";
import { socialImage } from "../seo/socialImage";
import { absoluteSiteUrl } from "../config/site";
import { marketSearchLocales, searchAlternates } from "../seo/localizedSearch";
import { getForexLibraryContent } from "./forexLibraryContent";
import { getMarketContent, type MarketSlug } from "./marketContent";
import { getInstitutionalMarketPage } from "./institutionalMarketPages";

export function createMarketMetadata(slug: MarketSlug, locale: Locale = "pt"): Metadata {
  const institutional = locale === "pt" || locale === "en" ? getInstitutionalMarketPage(slug, locale) : null;
  const content = institutional
    ? { metaTitle: institutional.metaTitle, metaDescription: institutional.metaDescription }
    : slug === "forex"
      ? getForexLibraryContent(locale)
      : getMarketContent(slug, locale);
  const path = `/${slug}`;
  const indexableLocale = slug === "fundos-imobiliarios" ? "pt" : locale === "pt" ? "pt" : "en";
  const canonical = localizedPath(path, indexableLocale);
  const url = absoluteSiteUrl(canonical);
  const preview = socialImage(slug === "forex" ? "forex" : "site");

  return {
    title: content.metaTitle,
    description: content.metaDescription,
    alternates: {
      canonical,
      languages: slug === "fundos-imobiliarios" ? undefined : searchAlternates(path, marketSearchLocales),
    },
    openGraph: {
      title: content.metaTitle,
      description: content.metaDescription,
      url,
      siteName: "Varejo Investidor",
      type: "article",
      locale: locale === "pt" ? "pt_BR" : locale,
      images: [preview],
    },
    twitter: {
      card: "summary_large_image",
      title: content.metaTitle,
      description: content.metaDescription,
      images: [preview.url],
    },
  };
}
