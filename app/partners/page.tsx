import { serializeJsonLd } from "../../src/security/serializeJsonLd";
import type { Metadata } from "next";
import { socialImage } from "../../src/seo/socialImage";
import { headers } from "next/headers";
import PartnersPage from "../../src/components/partners/PartnersPage";
import { loadPartnersPublicSettings } from "../../src/partners/publicSettings";
import { absoluteSiteUrl } from "../../src/config/site";
import { buildPageMetadata } from "../../src/data/localeMetadata";
import { isSupportedLocale, type Locale } from "../../src/i18n";
import { partnersCopyFor } from "../../src/partners/copy";

export async function generateMetadata(): Promise<Metadata> {
  const requested = headers().get("x-varejo-locale");
  const locale: Locale = isSupportedLocale(requested) ? requested : "pt";
  const copy = partnersCopyFor(locale);
  return buildPageMetadata("/partners", locale, {
    title: copy.metaTitle,
    description: copy.metaDescription,
    openGraph: {
      title: copy.metaTitle,
      description: copy.metaDescription,
      type: "website",
      images: [socialImage()],
      url: absoluteSiteUrl("/partners"),
      siteName: "Varejo Investidor",
    },
    twitter: {
      card: "summary_large_image",
      images: [socialImage().url],
      title: copy.metaTitle,
      description: copy.metaDescription,
    },
  });
}

export default async function Page() {
  const requested = headers().get("x-varejo-locale");
  const locale: Locale = isSupportedLocale(requested) ? requested : "pt";
  const settings = await loadPartnersPublicSettings(locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Varejo Investidor Partners",
    url: absoluteSiteUrl("/partners"),
    description: partnersCopyFor("pt").metaDescription,
    isPartOf: { "@type": "WebSite", name: "Varejo Investidor", url: "https://www.varejoinvestidor.com" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <PartnersPage settings={settings} />
    </>
  );
}
