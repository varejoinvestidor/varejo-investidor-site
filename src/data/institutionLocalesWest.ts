// Illustrative institutions grouped by market, not ranked or recommended.
// Artwork provenance: original institutional marks only; all are resized to local PNG.
// Official site assets: NatWest, RBC, TD, CaixaBank and Bancolombia.
// Barclays: official-domain favicon mirrored by DuckDuckGo; verified against the corporate mark.
// Verified brand artwork mirrored by Wikimedia Commons: Commonwealth Bank Logo.svg,
// BBVA logo 2025.svg, Banorte logo.svg, and Banco de Chile Logotipo.svg.
export const institutionLocalesWest = {
  en: {
    label: "Examples from English-speaking markets",
    markets: "United Kingdom, Canada and Australia",
    brands: [
      { name: "Barclays", domain: "barclays.co.uk", icon: "locale-west/barclays" },
      { name: "NatWest", domain: "natwest.com", icon: "locale-west/natwest" },
      { name: "Royal Bank of Canada", domain: "rbc.com", icon: "locale-west/rbc" },
      { name: "TD Canada Trust", domain: "td.com", icon: "locale-west/td" },
      { name: "Commonwealth Bank", domain: "commbank.com.au", icon: "locale-west/commbank" },
    ],
  },
  es: {
    label: "Ejemplos de mercados hispanohablantes",
    markets: "España, México, Chile y Colombia",
    brands: [
      { name: "BBVA", domain: "bbva.es", icon: "locale-west/bbva" },
      { name: "CaixaBank", domain: "caixabank.es", icon: "locale-west/caixabank" },
      { name: "Banorte", domain: "banorte.com", icon: "locale-west/banorte" },
      { name: "Banco de Chile", domain: "bancochile.cl", icon: "locale-west/banco-de-chile" },
      { name: "Bancolombia", domain: "bancolombia.com", icon: "locale-west/bancolombia" },
    ],
  },
} as const;
