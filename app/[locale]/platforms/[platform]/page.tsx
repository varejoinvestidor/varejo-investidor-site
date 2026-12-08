import { notFound } from "next/navigation";
import { PlatformPage } from "../../../../src/components/PlatformPage";
import { getPlatformContent, platformSlugs } from "../../../../src/data/platformContent";
import { isSupportedLocale, SUPPORTED_LOCALES } from "../../../../src/i18n";

import { getPlatformEditorial } from "../../../../src/components/platforms/platformEditorial";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.filter((locale) => locale !== "pt").flatMap((locale) => platformSlugs.map((platform) => ({ locale, platform })));
}

export function generateMetadata({ params }: { params: { locale: string; platform: string } }) {
  if (!isSupportedLocale(params.locale) || params.locale === "pt") return {};
  const content = getPlatformContent(params.locale, params.platform);
  if (!content) return {};
  return {
    title: `${content.title} | Varejo Investidor`,
    description: content.slug === "metatrader-5" ? content.metaDescription : getPlatformEditorial(params.locale).copy.cards[content.slug].use,
  };
}

export default function LocalizedPlatformPage({ params }: { params: { locale: string; platform: string } }) {
  if (!isSupportedLocale(params.locale) || params.locale === "pt") notFound();
  if (!getPlatformContent(params.locale, params.platform)) notFound();
  return <PlatformPage pageLocale={params.locale} slug={params.platform} />;
}
