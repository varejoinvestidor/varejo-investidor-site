import { serializeJsonLd } from "../security/serializeJsonLd";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../config/site";
import { SUPPORTED_LOCALES } from "../i18n/locales";
import { languageTag } from "../seo/localizedSearch";
import { getSiteSocialLinksForLanguage } from "../config/siteSocialLinks";

export function SiteJsonLd() {
  const sameAs = getSiteSocialLinksForLanguage("pt")
    .filter((link) => link.id !== "whatsapp")
    .map((link) => link.href);
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    sameAs,
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: { "@id": organization["@id"] },
    inLanguage: SUPPORTED_LOCALES.map(languageTag),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organization) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(website) }} />
    </>
  );
}
