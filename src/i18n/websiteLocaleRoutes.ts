// Public route families only. Account, support delivery, payment return, admin,
// API, preview, gated reports and member-only pages are not language rollouts.
export const WEBSITE_LOCALE_ROUTE_GROUPS = {
  principal: ["/", "/canais-whatsapp", "/artigos", "/sinais", "/educacao", "/select", "/private", "/servicos", "/partners", "/sobre"],
  formacao: ["/nivel-formiga", "/nivel-lobo", "/nivel-harpia"],
  mercados: ["/forex", "/acoes", "/cripto", "/etfs", "/ouro", "/petroleo", "/commodities", "/fundos-imobiliarios"],
  ferramentas: ["/ferramentas", "/ferramentas/painel-global", "/ferramentas/calendario-economico", "/ferramentas/ichimoku", "/ferramentas/lote-correto-forex", "/ferramentas/calculadora-forex", "/ferramentas/calculadora-juros-compostos", "/ferramentas/raio-x-carteira-global", "/calculadora-de-risco", "/plataformas", "/mesa-proprietaria"],
  institucional: ["/careers", "/eventos", "/idioma"],
} as const;

type WebsiteRoute = (typeof WEBSITE_LOCALE_ROUTE_GROUPS)[keyof typeof WEBSITE_LOCALE_ROUTE_GROUPS][number];
export type WebsiteRolloutLocale = "uk" | "ms";

// Matches UI, metadata, sitemap and middleware. Add a route ONLY after reviewing
// its full native UI, metadata, child widgets, links and behavior in this locale.
const verifiedRoutes: Record<WebsiteRolloutLocale, readonly WebsiteRoute[]> = {
  uk: ["/", "/artigos", "/sobre", "/canais-whatsapp", "/sinais", "/servicos"],
  ms: ["/", "/artigos", "/sobre", "/canais-whatsapp", "/sinais", "/servicos"],
};

export function isVerifiedWebsiteLocaleRoute(locale: WebsiteRolloutLocale, pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return (verifiedRoutes[locale] as readonly string[]).includes(clean)
    // The article loader admits only real published records of the requested locale.
    || /^\/artigos\/[^/]+$/.test(clean);
}
