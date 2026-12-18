import type { Metadata } from "next";
import { isSupportedLocale, type Locale } from "../i18n";
import { localizedPath } from "../i18n/routing";
import { socialImage } from "../seo/socialImage";
import { absoluteSiteUrl } from "../config/site";
import { marketSearchLocales, searchAlternates } from "../seo/localizedSearch";
import { marketPreviewFallback } from "../seo/publicPreviewCopy";
import { shareLocale } from "../seo/shareLocale";
import { forexLibraryContent } from "./forexLibraryContent";
import { isNativeMarketLocale, isNativeMarketSlug, marketGuides, marketGuideUi } from "./marketUkMsCopy";
import { marketContent, getMarketLabel, type MarketSlug } from "./marketContent";
import { getInstitutionalMarketPage } from "./institutionalMarketPages";

export function createMarketMetadata(slug: MarketSlug, locale: Locale = "pt"): Metadata {
  if (isNativeMarketLocale(locale) && isNativeMarketSlug(slug)) {
    const title = `${getMarketLabel(slug, locale)} | ${marketGuideUi[locale].library} | Varejo Investidor`;
    const description = marketGuides[locale][slug].subtitle;
    const canonical = absoluteSiteUrl(`/${locale}/${slug}`);
    const preview = socialImage(slug === "forex" ? "forex" : "site");
    return {
      title, description, alternates: { canonical, languages: { uk: absoluteSiteUrl(`/uk/${slug}`), ms: absoluteSiteUrl(`/ms/${slug}`) } },
      openGraph: { title, description, url: canonical, siteName: "Varejo Investidor", type: "article", locale: shareLocale(locale), images: [preview] },
      twitter: { card: "summary_large_image", title, description, images: [preview.url] },
    };
  }
  const institutional = locale === "pt" || locale === "en" ? getInstitutionalMarketPage(slug, locale) : null;
  const safeLocale = isSupportedLocale(locale) ? locale : "pt";
  const native = institutional ?? (slug === "forex" ? forexLibraryContent[safeLocale] : marketContent[slug][safeLocale]);
  const fallback = marketPreviewFallback(slug, safeLocale);
  const title = native?.metaTitle ?? fallback.title;
  const description = native?.metaDescription ?? fallback.description;
  const path = `/${slug}`;
  const indexableLocale = slug === "fundos-imobiliarios" ? "pt" : locale === "pt" ? "pt" : "en";
  const canonical = localizedPath(path, indexableLocale);
  const url = absoluteSiteUrl(localizedPath(path, safeLocale));
  const preview = socialImage(slug === "forex" ? "forex" : "site");

  return {
    title: title,
    description: description,
    alternates: {
      canonical,
      languages: slug === "fundos-imobiliarios" ? undefined : searchAlternates(path, marketSearchLocales),
    },
    openGraph: {
      title: title,
      description: description,
      url,
      siteName: "Varejo Investidor",
      type: "article",
      locale: shareLocale(safeLocale),
      images: [preview],
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: description,
      images: [preview.url],
    },
  };
}
