import { notFound } from "next/navigation";
import { PlatformPage } from "../../../../src/components/PlatformPage";
import { getPlatformContent, platformSlugs } from "../../../../src/data/platformContent";
import { isSupportedLocale, SUPPORTED_LOCALES } from "../../../../src/i18n";


export function generateStaticParams() {
  return SUPPORTED_LOCALES.filter((locale) => locale !== "pt").flatMap((locale) => platformSlugs.map((platform) => ({ locale, platform })));
}

export default function LocalizedPlatformPage({ params }: { params: { locale: string; platform: string } }) {
  if (!isSupportedLocale(params.locale) || params.locale === "pt") notFound();
  if (!getPlatformContent(params.locale, params.platform)) notFound();
  return <PlatformPage pageLocale={params.locale} slug={params.platform} />;
}
