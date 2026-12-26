import { serializeJsonLd } from "../../src/security/serializeJsonLd";
import type { Metadata } from "next";
import { headers } from "next/headers";
import PartnersPage from "../../src/components/partners/PartnersPage";
import {loadPublicPartnersGroup} from "../../src/partners/publicGroup";
import { loadPartnersPublicSettings } from "../../src/partners/publicSettings";
import { localizedPath } from "../../src/i18n/routing";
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

  });
}

export default async function Page() {
  const requested = headers().get("x-varejo-locale");
  const locale: Locale = isSupportedLocale(requested) ? requested : "pt";
  const [settings,groupUrl] = await Promise.all([loadPartnersPublicSettings(locale),loadPublicPartnersGroup(locale)]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Varejo Investidor Partners",
    url: absoluteSiteUrl(localizedPath("/partners", locale)),
    description: partnersCopyFor(locale).metaDescription,
    isPartOf: { "@type": "WebSite", name: "Varejo Investidor", url: "https://www.varejoinvestidor.com" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <PartnersPage settings={settings} publicPtGroupUrl={groupUrl} />
    </>
  );
}
