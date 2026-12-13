// Preserve the existing trading tickets, chart screenshots and players on these PT analyses.
const originalTradingSlugs = new Set<string>([
  "xauusd-wti-chfjpy-e-btc",
  "us30-e-uspx500-para-onde-vai",
  "venda-bitcoin-sinal",
  "analise-us30-ichimoku-para-onde-ira-o-indice-americano",
  "chfjpy-alvo-em-187886-185350",
  "nvidia-em-alta-de-29-sera-que-a-alta-continua",
  "bitcoin-alvo-em-49-mil-dolares",
  "bnb",
]);

export const usesOriginalTradingArticle = (language: string, slug: string): boolean =>
  language === "pt" && originalTradingSlugs.has(slug);
