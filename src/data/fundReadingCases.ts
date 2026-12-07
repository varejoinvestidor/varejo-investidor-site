import type { CommodityReadingContent } from "./commodityReadingCases";

export type FundReadingSlug = "etfs" | "fundos-imobiliarios";

const etf = {
  pt: {
    eyebrow: "Exemplo didático",
    title: "Dois ETFs podem esconder a mesma concentração",
    caseTitle: "Quanto da carteira está, de fato, na mesma empresa?",
    scenario: "Imagine uma carteira com 60% no ETF A e 40% no ETF B. A mesma empresa representa 25% do ETF A e 15% do ETF B. Sua exposição indireta à empresa soma 15 pontos percentuais pelo ETF A (60% × 25%) e 6 pelo ETF B (40% × 15%).",
    takeaway: "Ao todo, 21% da carteira está exposta a uma única empresa. Ter dois ETFs não significa ter duas exposições independentes: nomes e índices diferentes podem carregar as mesmas posições. A conta é uma fotografia dos pesos usados no exemplo.",
    monitorTitle: "O que acompanhar",
    monitor: [
      { title: "Composição real", detail: "Compare as posições dos dois ETFs na mesma data e some o peso de cada empresa na carteira, considerando o valor investido em cada fundo." },
      { title: "Setor, país e moeda", detail: "Mesmo com empresas diferentes, os fundos podem compartilhar riscos por concentração setorial, geográfica ou exposição cambial." },
      { title: "Metodologia e rebalanceamento", detail: "Verifique como cada índice escolhe e pondera empresas e quando revisa a composição; a sobreposição pode mudar." },
    ],
    disclaimer: "Pesos e fundos fictícios para fins educacionais; não são uma indicação de investimento.",
  },
  en: {
    eyebrow: "Worked example",
    title: "Two ETFs can hide the same concentration",
    caseTitle: "How much of the portfolio is really exposed to one company?",
    scenario: "Imagine a portfolio with 60% in ETF A and 40% in ETF B. The same company makes up 25% of ETF A and 15% of ETF B. Your indirect exposure adds up to 15 percentage points through ETF A (60% × 25%) and six through ETF B (40% × 15%).",
    takeaway: "In total, 21% of the portfolio is exposed to one company. Two ETFs are not necessarily two independent exposures: differently named funds and indices can hold the same positions. The calculation is a snapshot based on the example weights.",
    monitorTitle: "What to watch",
    monitor: [
      { title: "Underlying holdings", detail: "Compare both funds’ holdings as of the same date and add up each company’s portfolio weight based on how much you hold in each ETF." },
      { title: "Sector, country, and currency", detail: "Funds with different companies can still share risks through sector or geographic concentration or currency exposure." },
      { title: "Index rules and rebalancing", detail: "Check how each index selects and weights companies and when it reviews its holdings; the overlap can change." },
    ],
    disclaimer: "Hypothetical weights and funds for education; not an investment recommendation.",
  },
  es: {
    eyebrow: "Ejemplo práctico",
    title: "Dos ETF pueden ocultar la misma concentración",
    caseTitle: "¿Qué parte de la cartera está realmente expuesta a una sola empresa?",
    scenario: "Imagina una cartera con un 60% en el ETF A y un 40% en el ETF B. La misma empresa representa un 25% del ETF A y un 15% del ETF B. Tu exposición indirecta suma 15 puntos porcentuales a través del ETF A (60% × 25%) y 6 a través del ETF B (40% × 15%).",
    takeaway: "En total, un 21% de la cartera está expuesto a una sola empresa. Dos ETF no equivalen necesariamente a dos exposiciones independientes: fondos e índices con nombres distintos pueden tener las mismas posiciones. El cálculo refleja los pesos del ejemplo en un momento determinado.",
    monitorTitle: "Qué observar",
    monitor: [
      { title: "Composición de los fondos", detail: "Compara las posiciones de ambos fondos en la misma fecha y suma el peso de cada empresa en la cartera según lo invertido en cada ETF." },
      { title: "Sector, país y divisa", detail: "Aunque incluyan empresas distintas, los fondos pueden compartir riesgos por concentración sectorial o geográfica, o por exposición cambiaria." },
      { title: "Reglas del índice y rebalanceo", detail: "Revisa cómo selecciona y pondera cada índice a las empresas y cuándo actualiza su composición; la coincidencia puede cambiar." },
    ],
    disclaimer: "Pesos y fondos hipotéticos con fines educativos; no son una recomendación de inversión.",
  },
} satisfies Record<"pt" | "en" | "es", CommodityReadingContent>;

const fii = {
  eyebrow: "Exemplo didático",
  title: "O rendimento do mês passado não é garantia",
  caseTitle: "Um imóvel desocupado mudou a conta do fundo",
  scenario: "Um FII fictício com 100 mil cotas recebe R$ 100 mil em aluguéis por mês e tem R$ 30 mil em despesas recorrentes. O resultado mensal simplificado é R$ 70 mil, ou R$ 0,70 por cota. Se a saída de um inquilino reduzir os aluguéis para R$ 80 mil e as despesas não mudarem, o resultado cai para R$ 50 mil, ou R$ 0,50 por cota.",
  takeaway: "A receita de aluguel caiu 20%, mas o resultado por cota caiu cerca de 28,6%, porque as despesas permaneceram iguais. O exemplo calcula o resultado recorrente simplificado, não o valor distribuído: outros recebimentos, despesas e o momento em que o dinheiro entra no caixa podem mudar a distribuição.",
  monitorTitle: "O que acompanhar",
  monitor: [
    { title: "Vacância e locatários", detail: "Em fundos de imóveis, veja quanto da área está desocupada, quanta receita se perdeu e se poucos locatários pagam boa parte dos aluguéis." },
    { title: "Renda recorrente e eventos pontuais", detail: "Separe aluguéis e outras receitas habituais de ganhos extraordinários, como a venda de um imóvel, antes de interpretar um mês de distribuição alta." },
    { title: "Riscos do fundo", detail: "Nos fundos de imóveis, observe prazos de contratos, despesas e dívidas; nos fundos de recebíveis, acompanhe a concentração por devedor, atrasos e garantias." },
  ],
  disclaimer: "Valores e fundo fictícios para fins educacionais; não representam promessa de rendimento.",
} satisfies CommodityReadingContent;

export function getFundReadingContent(slug: string, locale: string): CommodityReadingContent | null {
  const language = locale.toLowerCase().split(/[-_]/, 1)[0];
  if (slug === "fundos-imobiliarios") return language === "pt" ? fii : null;
  if (slug !== "etfs" || (language !== "pt" && language !== "en" && language !== "es")) return null;
  return etf[language];
}
