import type { Locale } from "../../i18n";
import type { MarketSlug } from "../marketContent";
import { buildInstitutionalPage } from "./buildPage";
import { institutionalMarketCopyEn } from "./enCopy";
import { institutionalMarketCopyPt } from "./ptCopy";
import type { InstitutionalMarketPage } from "./types";

const INSTITUTIONAL_SLUGS = new Set<MarketSlug>(["acoes", "forex", "etfs", "ouro", "petroleo", "cripto", "commodities"]);

export function getInstitutionalMarketPage(slug: MarketSlug, locale: Locale): InstitutionalMarketPage | null {
  if (!INSTITUTIONAL_SLUGS.has(slug)) return null;

  const key = slug as keyof typeof institutionalMarketCopyPt;

  const copy = locale === "pt" ? institutionalMarketCopyPt[key] : institutionalMarketCopyEn[key];
  const page = buildInstitutionalPage(key, copy, locale);
  if (key === "cripto") page.sections.push(locale === "pt" ? {
    id: "section-10", eyebrow: "Aprendizado contínuo", title: "Estudo, simulação e revisão",
    paragraphs: ["O aprendizado não termina ao comprar um criptoativo. Compare a tese com dados, registre o que invalidaria sua leitura e simule antes de colocar dinheiro em risco.", "Mantenha um diário simples: motivo da decisão, horizonte, fonte dos dados e o que você aprendeu. Avalie também como custódia, liquidez e taxas mudam o resultado."],
  } : {
    id: "section-10", eyebrow: "Continuous learning", title: "Study, simulate and review",
    paragraphs: ["Learning does not end when you buy a cryptoasset. Check the thesis against data, write down what would invalidate it, and simulate before putting money at risk.", "Keep a simple journal: why you made the decision, the time horizon, the data source and what you learned. Track how custody, liquidity and fees affect the outcome."],
  });
  if (key === "commodities") page.sections.push(locale === "pt" ? {
    id: "section-10", eyebrow: "Gestão de risco", title: "Diversificação por cadeia e horizonte",
    paragraphs: ["Energia, metais e agricultura não respondem da mesma forma aos ciclos. Compare o que você detém, como cada cadeia reage e em que prazo seu plano precisa funcionar.", "Commodities distintas podem concentrar a mesma exposição a uma moeda, rota, clima ou fator industrial. Diversificar significa entender essas dependências, não apenas contar ativos."],
  } : {
    id: "section-10", eyebrow: "Risk management", title: "Diversification across supply chains and horizons",
    paragraphs: ["Energy, metals and agriculture do not react the same way to market cycles. Compare what you hold, how each supply chain responds and the time horizon your plan needs to cover.", "Different commodities can share exposure to a currency, route, weather event or industrial factor. Diversification means understanding these links, not just counting holdings."],
  });
  return page;
}

export function institutionalMetadata(slug: MarketSlug, locale: Locale) {
  const page = getInstitutionalMarketPage(slug, locale === "pt" ? "pt" : "en");
  if (!page) return null;
  return { title: page.metaTitle, description: page.metaDescription };
}
