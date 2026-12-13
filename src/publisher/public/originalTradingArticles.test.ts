import assert from "node:assert/strict";
import test from "node:test";
import { usesOriginalTradingArticle } from "./originalTradingArticles";

test("restores only the eight specifically reviewed PT trading analyses", () => {
  const analyses = [
    "xauusd-wti-chfjpy-e-btc", "us30-e-uspx500-para-onde-vai", "venda-bitcoin-sinal",
    "analise-us30-ichimoku-para-onde-ira-o-indice-americano", "chfjpy-alvo-em-187886-185350",
    "nvidia-em-alta-de-29-sera-que-a-alta-continua", "bitcoin-alvo-em-49-mil-dolares", "bnb",
  ];
  for (const slug of analyses) {
    assert.equal(usesOriginalTradingArticle("pt",slug),true);
    assert.equal(usesOriginalTradingArticle("fr",slug),false);
    assert.equal(usesOriginalTradingArticle("pt",slug+"-outra"),false);
  }
  for (const slug of [
    "ichimoku-o-mercado-nao-e-uma-colecao-de-sinais-e-um-sistema-de-relacoes",
    "bitcoin-e-ouro-ativos-diferentes-mercados-distintos-mas-comportamentos-tecnicos-que-podem-se-repetir",
    "bnb-a-criptomoeda-que-transformou-o-ecossistema-binance-em-um-dos-maiores-ativos-do-mercado-digital",
  ]) assert.equal(usesOriginalTradingArticle("pt",slug),false);
});
