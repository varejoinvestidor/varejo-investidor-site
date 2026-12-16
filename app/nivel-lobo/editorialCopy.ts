export type AdvancedTrack = "lobo" | "harpia";

type Editorial = {
  headline: string;
  intro: string;
  outcomes: readonly string[];
  caseTitle: string;
  caseIntro: string;
  caseSteps: readonly (readonly [string, string])[];
  caseNote: string;
  explore: string;
};

const pt: Record<AdvancedTrack, Editorial> = {
  lobo: {
    headline: "Da leitura de mercado à decisão.",
    intro: "Entenda o que move o preço, defina quando uma ideia deixa de valer e aprenda a dimensionar o risco antes de operar.",
    outcomes: [
      "Escreva o cenário e o que invalidaria a hipótese antes de pensar na ordem.",
      "Compare liquidez, custos e exposição de instrumentos como câmbio, ouro e índices.",
      "Separe uma coincidência entre preços de uma exposição que se repete na carteira.",
      "Some o risco das posições abertas e defina limites de perda e concentração.",
      "Revise decisões num diário e separe o capital operacional do patrimônio de longo prazo.",
    ],
    caseTitle: "Quanto arriscar se a leitura estiver errada?",
    caseIntro: "Simulação: com R$ 10.000 de capital operacional, o limite escolhido para uma operação hipotética é de R$ 100 (1%).",
    caseSteps: [
      ["Defina a invalidação", "A entrada simulada é de R$ 25 por unidade e a hipótese deixa de valer a R$ 24,50."],
      ["Dimensione a posição", "R$ 100 ÷ R$ 0,50 = 200 unidades antes de custos; com custos previstos, o tamanho precisa ser menor."],
      ["Decida se vale operar", "Se a liquidez for insuficiente ou o risco se somar ao de outras posições, reduzir ou não operar também é uma decisão."],
    ],
    caseNote: "Exemplo didático, não recomendação. Um stop não garante preço de execução; custos e saltos de preço podem ampliar a perda.",
    explore: "Veja como a trilha se aplica",
  },
  harpia: {
    headline: "Estruture o patrimônio para décadas.",
    intro: "Conecte juros, moedas e geopolítica às decisões de alocação, proteção e continuidade do patrimônio familiar.",
    outcomes: [
      "Trace o caminho entre uma decisão monetária, o câmbio e o custo do capital.",
      "Separe liquidez, renda, crescimento e proteção por objetivo e prazo.",
      "Mapeie quem decide, quem tem acesso aos documentos e como preservar continuidade.",
      "Compare jurisdição, custódia e risco cambial antes de escolher um veículo global.",
      "Defina regras de revisão e rebalanceamento em vez de reagir a cada manchete.",
    ],
    caseTitle: "O patrimônio cresce, mas a liquidez acompanha?",
    caseIntro: "Família fictícia: R$ 1 milhão bruto, sendo R$ 650 mil em imóvel, R$ 250 mil no negócio próprio e R$ 100 mil em aplicações líquidas.",
    caseSteps: [
      ["Meça a concentração", "O imóvel sozinho representa 65% do total; imóvel e empresa somam 90% em ativos de venda mais demorada."],
      ["Faça um teste de caixa", "Com R$ 60 mil previstos para o próximo ano, restariam R$ 40 mil líquidos antes de impostos, dívidas e imprevistos."],
      ["Planeje por horizonte", "Antes de ampliar a exposição global, compare cenários de caixa, objetivos em cada moeda e a capacidade de manter os ativos sem venda forçada."],
    ],
    caseNote: "Exemplo didático, não recomendação de alocação, estrutura jurídica ou tratamento tributário.",
    explore: "Veja como a trilha se aplica",
  },
};

const en: Record<AdvancedTrack, Editorial> = {
  lobo: {
    headline: "From reading the market to making a decision.",
    intro: "Understand what moves prices, identify what would invalidate a trade idea, and learn to size risk before entering.",
    outcomes: [
      "Write down the scenario and what would invalidate it before considering an order.",
      "Compare liquidity, costs, and exposure across currencies, gold, and indices.",
      "Distinguish a coincidence in price moves from overlapping portfolio exposure.",
      "Measure combined risk across open positions and set loss and concentration limits.",
      "Review decisions in a journal and separate trading capital from long-term wealth.",
    ],
    caseTitle: "How much is at risk if the idea is wrong?",
    caseIntro: "Simulation: with $10,000 in trading capital, a hypothetical trade has a $100 risk budget (1%).",
    caseSteps: [
      ["Set the invalidation point", "The simulated entry is $25 per unit and the idea is invalid below $24.50."],
      ["Size the position", "$100 ÷ $0.50 = 200 units before costs; expected costs would lower that size."],
      ["Decide whether to trade", "If liquidity is too thin or existing positions add to the risk, reducing or skipping the trade is also a decision."],
    ],
    caseNote: "Educational example, not a recommendation. A stop does not guarantee execution price; costs and gaps can increase losses.",
    explore: "See the track in practice",
  },
  harpia: {
    headline: "Build a wealth plan for decades.",
    intro: "Connect rates, currencies, and geopolitics to allocation, protection, and long-term family wealth decisions.",
    outcomes: [
      "Trace a monetary policy decision through exchange rates and the cost of capital.",
      "Assign liquidity, income, growth, and protection to specific goals and time horizons.",
      "Map who can make decisions, access records, and keep the plan running.",
      "Compare jurisdiction, custody, and currency risk before choosing a global vehicle.",
      "Set review and rebalancing rules rather than reacting to every headline.",
    ],
    caseTitle: "Wealth is growing, but is there enough cash?",
    caseIntro: "Fictional family: $1 million in gross assets, consisting of $650,000 in property, $250,000 in a private business, and $100,000 in liquid investments.",
    caseSteps: [
      ["Measure concentration", "Property alone makes up 65% of gross assets; property and the business account for 90% in harder-to-sell holdings."],
      ["Stress-test available cash", "With $60,000 due over the next year, $40,000 would remain before taxes, debts, and unexpected expenses."],
      ["Plan by time horizon", "Before adding global exposure, compare cash scenarios, objectives by currency, and the ability to hold assets without a forced sale."],
    ],
    caseNote: "Educational example only, not an allocation, legal structure, or tax recommendation.",
    explore: "See the track in practice",
  },
};

export function getAdvancedEditorial(track: AdvancedTrack, locale: string): Editorial | undefined {
  return locale === "pt" ? pt[track] : locale === "en" ? en[track] : undefined;
}
