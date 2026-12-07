import { serializeJsonLd } from "../security/serializeJsonLd";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../config/site";
import { getSiteSocialLinksForLanguage } from "../config/siteSocialLinks";

export function SiteJsonLd() {
  const sameAs = getSiteSocialLinksForLanguage("pt")
    .filter((link) => link.id !== "whatsapp")
    .map((link) => link.href);
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    sameAs,
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: organization,
    inLanguage: ["pt-BR", "en", "es"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organization) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(website) }} />
    </>
  );
}
