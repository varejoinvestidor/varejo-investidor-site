import { headers } from "next/headers";
import { buildPageMetadata } from "../../src/data/localeMetadata";
import nativeAbout from "../../src/data/aboutRollout.json";
import { isLimitedWebsiteLocale } from "../../src/i18n/locales";

export function generateMetadata() {
  const locale = headers().get("x-varejo-locale");
  return isLimitedWebsiteLocale(locale) ? buildPageMetadata("/sobre", locale, nativeAbout[locale].seo) : {};
}

export default function SobreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
