export type EtfSceneState = {
  label: string;
  headline: string;
  detail: string;
  items: readonly { label: string; value: string; weight?: number }[];
};

export type EtfScene = {
  kind: "basket" | "flow" | "families" | "nav" | "metrics" | "cards" | "balance" | "risk" | "grid" | "checklist";
  title: string;
  summary: string;
  states: readonly EtfSceneState[];
};

type ItemInput = readonly [label: string, value: string, weight?: number];

function state(label: string, headline: string, detail: string, ...items: ItemInput[]): EtfSceneState {
  return { label, headline, detail, items: items.map(([label, value, weight]) => (
    weight === undefined ? { label, value } : { label, value, weight }
  )) };
}

function scene(kind: EtfScene["kind"], title: string, summary: string, ...states: EtfSceneState[]): EtfScene {
  return { kind, title, summary, states };
}

const pt = [
  scene("basket", "Uma cota, várias exposições", "Um ETF é um fundo negociado em bolsa. O que você acessa depende do que ele carrega e das regras que segue.",
    state("Cesta", "Da cota para os ativos", "Comprar uma cota dá exposição econômica ao fundo, não posse direta de cada ativo da cesta.",
      ["Cota", "Negociada em bolsa"], ["Carteira", "Ativos e outras posições"], ["Composição", "Pesos seguem a estratégia"]),
    state("Exposição", "Nem toda cesta é ampla", "Um único ETF pode reunir muitas empresas e ainda concentrar boa parte do risco num mercado.",
      ["Índice amplo", "Vários setores"], ["Índice setorial", "Um setor em foco"], ["Índice temático", "Uma tese específica"])),
  scene("flow", "Como as cotas circulam", "Na bolsa, investidores negociam cotas existentes. Criação e resgate acontecem entre participantes autorizados e o fundo.",
    state("Negociação", "Investidor ↔ mercado", "Uma compra na bolsa normalmente transfere cotas existentes, sem exigir que o fundo compre os ativos naquele momento.",
      ["Comprador", "Envia uma ordem"], ["Bolsa", "Casa ordens compatíveis"], ["Vendedor", "Entrega cotas existentes"]),
    state("Criação", "Novas cotas entram", "Um participante autorizado entrega uma cesta de ativos ou dinheiro, conforme as regras do ETF, e recebe um lote de cotas.",
      ["Participante autorizado", "Entrega ativos ou dinheiro"], ["Fundo", "Emite cotas"], ["Mercado", "Pode receber as novas cotas"]),
    state("Resgate", "Cotas saem de circulação", "O participante autorizado devolve um lote de cotas e recebe ativos ou dinheiro, conforme a estrutura do fundo.",
      ["Participante autorizado", "Devolve cotas"], ["Fundo", "Cancela as cotas"], ["Liquidação", "Entrega ativos ou dinheiro"])),
  scene("families", "Famílias com motores diferentes", "Antes de comparar dois ETFs, descubra o que faz o preço de cada um variar.",
    state("Ações", "Lucros e avaliações", "Um fundo de ações pode seguir um mercado inteiro, um país, um setor ou um recorte por fator.",
      ["Empresas", "Resultados e expectativas"], ["Setores", "Sensibilidade econômica"], ["Índice", "Critérios e pesos"]),
    state("Renda fixa", "Juros e crédito", "Uma carteira de títulos pode cair mesmo quando paga juros. Prazo e qualidade de crédito mudam a sensibilidade.",
      ["Duração", "Sensibilidade aos juros"], ["Crédito", "Risco do emissor"], ["Moeda", "Exposição cambial"]),
    state("Commodities", "Preço e forma de exposição", "Exposição física, futuros e ações de produtoras não reagem necessariamente da mesma forma.",
      ["Físico", "Exposição ao bem"], ["Futuros", "Curva e rolagem"], ["Produtoras", "Risco empresarial"])),
  scene("nav", "Preço de tela não é valor patrimonial", "Ágio ou deságio = preço em bolsa ÷ valor patrimonial por cota (NAV) − 1. Os três exemplos são fictícios.",
    state("Ágio", "+2%", "A cota negocia 2% acima do valor patrimonial neste exemplo. Não confunda ágio com alta do ativo.",
      ["Preço em bolsa", "R$ 102"], ["NAV por cota", "R$ 100"], ["Relação", "Acima do NAV"]),
    state("Paridade", "0%", "O preço em bolsa coincide com o NAV no exemplo. O spread entre compra e venda ainda pode existir.",
      ["Preço em bolsa", "R$ 100"], ["NAV por cota", "R$ 100"], ["Relação", "Igual ao NAV"]),
    state("Deságio", "−2%", "A cota negocia 2% abaixo do NAV. Compare horários de referência: um NAV desatualizado pode distorcer a leitura.",
      ["Preço em bolsa", "R$ 98"], ["NAV por cota", "R$ 100"], ["Relação", "Abaixo do NAV"])),
  scene("metrics", "Como comparar a qualidade", "Compare ETFs com objetivos semelhantes e no mesmo período; taxa baixa não explica tudo.",
    state("Execução", "O custo de entrar e sair", "Observe as condições de negociação e não apenas o volume que aparece no gráfico diário.",
      ["Spread", "Diferença entre compra e venda"], ["Profundidade", "Quantidade disponível nos preços"], ["Horário", "Liquidez pode mudar no pregão"]),
    state("Acompanhamento", "O resultado frente ao índice", "Um ETF indexado nem sempre entrega o mesmo retorno do seu índice.",
      ["Taxa do fundo", "Despesa publicada"], ["Diferença de retorno", "Fundo menos índice"], ["Erro de aderência", "Variação dessa diferença"])),
  scene("cards", "Três formas de recortar o mercado", "Exemplos de categorias, não de fundos específicos. A metodologia é mais importante que o rótulo.",
    state("Mercado amplo", "Abrangência", "Um índice amplo busca cobrir parte relevante de um mercado, mas as maiores posições ainda podem dominar.",
      ["Universo", "Muitas empresas"], ["Ponderação", "Pode favorecer grandes empresas"], ["Limite", "Pode focar um só país"]),
    state("Setor", "Foco econômico", "Um índice setorial reúne empresas de uma atividade econômica, como bancos ou energia.",
      ["Universo", "Setor definido"], ["Fonte de risco", "Choques comuns do setor"], ["Limite", "Menos diversidade entre atividades"]),
    state("Tema", "Tese em carteira", "Um índice temático agrupa empresas ligadas a uma ideia; confira como essa ligação é definida.",
      ["Universo", "Empresas ligadas ao tema"], ["Filtro", "Pode usar critérios de receita"], ["Limite", "Sobreposição com índices amplos"])),
  scene("balance", "O peso muda sem nova compra", "Cenário fictício com dois blocos. Rebalancear é comparar o peso atual com um alvo previamente definido.",
    state("Após a oscilação", "65% / 35%", "O bloco A subiu relativamente ao B. A carteira ficou mais concentrada em A sem mudar o número de cotas.",
      ["Bloco A", "65%", 65], ["Bloco B", "35%", 35]),
    state("Peso-alvo", "60% / 40%", "Voltar ao alvo exigiria deslocar 5 pontos percentuais de A para B, antes de custos. Um aporte destinado a B também pode reduzir o desvio.",
      ["Bloco A", "60%", 60], ["Bloco B", "40%", 40])),
  scene("risk", "Três riscos que o nome não mostra", "A cota pode concentrar riscos de moeda, carteira e estrutura ao mesmo tempo.",
    state("Câmbio", "Em qual moeda está o risco?", "A moeda de negociação não revela, sozinha, a exposição cambial dos ativos ou a existência de proteção.",
      ["Moeda da cota", "Como o preço aparece"], ["Moeda dos ativos", "Exposição econômica"], ["Hedge", "Leia a política cambial"]),
    state("Concentração", "Quantas posições movem o fundo?", "Centenas de posições não impedem concentração quando poucas empresas, setores ou países têm os maiores pesos.",
      ["Maiores posições", "Peso acumulado"], ["Setores", "Riscos comuns"], ["Outros ETFs", "Possível sobreposição"]),
    state("Estrutura", "Como o fundo obtém exposição?", "A composição real depende da estrutura. Derivativos podem introduzir risco de contraparte e de garantias.",
      ["Replicação", "Integral, amostragem ou sintética"], ["Contraparte", "Quem assume a outra ponta"], ["Liquidez", "Cota e ativos subjacentes"])),
  scene("grid", "Um mapa de categorias para comparar", "Cruze a classe de ativo com o recorte do índice. Use a categoria como ponto de partida, não como resposta.",
    state("Por classe", "O que está na cesta?", "Primeiro identifique de onde vem a exposição econômica.",
      ["Ações", "Empresas"], ["Renda fixa", "Títulos"], ["Commodities", "Ativos físicos ou derivativos"], ["Multiativos", "Combinação de classes"]),
    state("Por recorte", "Qual conjunto está representado?", "Dois ETFs da mesma classe podem ter universos muito diferentes.",
      ["Geografia", "País, região ou mundo"], ["Setor", "Atividade econômica"], ["Fator", "Critério como valor ou qualidade"], ["Prazo", "Faixa de vencimentos de títulos"])),
  scene("checklist", "Da ficha do fundo à revisão", "Use uma lista verificável para entender a exposição antes e acompanhar mudanças depois.",
    state("Antes", "Confira o que você está levando", "Comece pelo objetivo do fundo e registre os critérios usados na comparação.",
      ["Documentos", "Leia objetivo e índice"], ["Carteira", "Cheque maiores posições"], ["Negociação", "Verifique spread e horário"]),
    state("Na revisão", "Veja se a exposição mudou", "Compare a composição e o comportamento do fundo com os critérios que você registrou.",
      ["Exposição", "Revise pesos e sobreposição"], ["Aderência", "Compare retorno com o índice"], ["Estrutura", "Leia mudanças na metodologia"])),
] as const;

const en = [
  scene("basket", "One share, several exposures", "An ETF is an exchange-traded fund. What you get depends on what it holds and the rules it follows.",
    state("Basket", "From share to holdings", "Buying an ETF share gives you economic exposure to the fund, not direct ownership of each asset in the basket.",
      ["Share", "Trades on an exchange"], ["Portfolio", "Assets and other positions"], ["Composition", "Weights follow the strategy"]),
    state("Exposure", "Not every basket is broad", "A single ETF can hold many companies and still concentrate much of its risk in one market.",
      ["Broad index", "Several sectors"], ["Sector index", "One industry in focus"], ["Thematic index", "A specific investment theme"])),
  scene("flow", "How shares circulate", "Investors trade existing shares on the exchange. Creation and redemption take place between authorized participants and the fund.",
    state("Trading", "Investor ↔ market", "Buying on an exchange normally transfers existing shares without requiring the fund to buy assets at that moment.",
      ["Buyer", "Places an order"], ["Exchange", "Matches compatible orders"], ["Seller", "Delivers existing shares"]),
    state("Creation", "New shares enter circulation", "An authorized participant delivers securities or cash under the ETF’s rules and receives a block of shares.",
      ["Authorized participant", "Delivers securities or cash"], ["Fund", "Issues shares"], ["Market", "May receive the new shares"]),
    state("Redemption", "Shares leave circulation", "An authorized participant returns a block of shares and receives securities or cash, depending on the ETF’s structure.",
      ["Authorized participant", "Returns shares"], ["Fund", "Cancels shares"], ["Settlement", "Delivers securities or cash"])),
  scene("families", "ETF families have different drivers", "Before comparing two ETFs, identify what moves the price of each one.",
    state("Equities", "Earnings and valuations", "An equity fund may track an entire market, a country, an industry, or a factor-based group.",
      ["Companies", "Earnings and expectations"], ["Sectors", "Economic sensitivity"], ["Index", "Selection and weighting"]),
    state("Fixed income", "Rates and credit", "A bond portfolio can fall even while paying interest. Maturity and credit quality change its sensitivity.",
      ["Duration", "Interest-rate sensitivity"], ["Credit", "Issuer risk"], ["Currency", "Exchange-rate exposure"]),
    state("Commodities", "Price and type of exposure", "Physical holdings, futures, and shares of commodity producers need not respond the same way.",
      ["Physical", "Exposure to the commodity"], ["Futures", "Curve and roll"], ["Producers", "Business risk"])),
  scene("nav", "Market price is not net asset value", "Premium or discount = market price ÷ net asset value per share (NAV) − 1. All three examples are hypothetical.",
    state("Premium", "+2%", "The share trades 2% above NAV in this example. A premium does not mean the underlying asset has risen.",
      ["Market price", "$102"], ["NAV per share", "$100"], ["Relationship", "Above NAV"]),
    state("At NAV", "0%", "Market price equals NAV in this example. A bid–ask spread may still apply.",
      ["Market price", "$100"], ["NAV per share", "$100"], ["Relationship", "Matches NAV"]),
    state("Discount", "−2%", "The share trades 2% below NAV. Check the valuation times: a stale NAV can make the discount misleading.",
      ["Market price", "$98"], ["NAV per share", "$100"], ["Relationship", "Below NAV"])),
  scene("metrics", "How to compare fund quality", "Compare ETFs with similar objectives over the same period. A low fee does not tell the whole story.",
    state("Execution", "The cost of trading", "Look at trading conditions as well as the volume you see on a daily chart.",
      ["Bid–ask spread", "Gap between bid and ask"], ["Depth", "Quantity available at each price"], ["Time of day", "Liquidity can change intraday"]),
    state("Tracking", "Performance relative to the index", "An index ETF does not always deliver exactly the same return as its benchmark.",
      ["Fund fee", "Published expense"], ["Tracking difference", "Fund return minus index return"], ["Tracking error", "Variability of that difference"])),
  scene("cards", "Three ways to slice the market", "These are categories, not specific funds. The methodology matters more than the label.",
    state("Broad market", "Wide coverage", "A broad index aims to cover a meaningful part of a market, but the largest holdings can still dominate.",
      ["Universe", "Many companies"], ["Weighting", "May favor large companies"], ["Limit", "May cover only one country"]),
    state("Sector", "One economic activity", "A sector index groups companies in an industry such as banking or energy.",
      ["Universe", "Defined industry"], ["Risk driver", "Shared industry shocks"], ["Limit", "Less diversity across industries"]),
    state("Theme", "An idea in a portfolio", "A thematic index groups companies linked to an idea. Check how the index defines that connection.",
      ["Universe", "Companies tied to the theme"], ["Filter", "May use revenue rules"], ["Limit", "Overlap with broad indices"])),
  scene("balance", "Weights move without new trades", "Hypothetical portfolio with two sleeves. Rebalancing starts by comparing current weights with a previously set target.",
    state("After drift", "65% / 35%", "Sleeve A outperformed B. The portfolio became more concentrated in A without changing the number of shares held.",
      ["Sleeve A", "65%", 65], ["Sleeve B", "35%", 35]),
    state("Target weights", "60% / 40%", "Returning to target would mean shifting five percentage points from A to B before costs. New contributions directed to B can also reduce the gap.",
      ["Sleeve A", "60%", 60], ["Sleeve B", "40%", 40])),
  scene("risk", "Three risks the fund name cannot show", "An ETF share can carry currency, holdings, and structural risks at the same time.",
    state("Currency", "Where is the currency risk?", "The trading currency alone does not tell you the holdings’ currency exposure or whether it is hedged.",
      ["Trading currency", "How the price is quoted"], ["Asset currency", "Economic exposure"], ["Hedging", "Read the currency policy"]),
    state("Concentration", "How many holdings move the fund?", "Hundreds of positions do not rule out concentration if a few companies, sectors, or countries carry the largest weights.",
      ["Largest holdings", "Combined weight"], ["Sectors", "Shared risks"], ["Other ETFs", "Possible overlap"]),
    state("Structure", "How does the fund get exposure?", "Actual holdings depend on the structure. Derivatives can introduce counterparty and collateral risk.",
      ["Replication", "Full, sampling, or synthetic"], ["Counterparty", "Who takes the other side"], ["Liquidity", "Shares and underlying assets"])),
  scene("grid", "A map of ETF categories", "Cross-reference the asset class with the index’s focus. Use the category as a starting point, not an answer.",
    state("By asset class", "What is in the basket?", "First identify where the economic exposure comes from.",
      ["Equities", "Companies"], ["Fixed income", "Bonds"], ["Commodities", "Physical assets or derivatives"], ["Multi-asset", "A mix of asset classes"]),
    state("By focus", "Which group does it represent?", "Two ETFs in the same asset class may cover very different universes.",
      ["Geography", "Country, region, or global"], ["Industry", "Economic activity"], ["Factor", "A criterion such as value or quality"], ["Maturity", "Bond maturity range"])),
  scene("checklist", "From fund factsheet to review", "Use a checklist to understand the exposure upfront and track changes over time.",
    state("Before", "Check what you are getting", "Start with the fund’s objective and record the criteria you use to compare it.",
      ["Documents", "Read the objective and index"], ["Holdings", "Check the largest positions"], ["Trading", "Check spread and trading hours"]),
    state("At review", "See if the exposure changed", "Compare the fund’s holdings and behavior with the criteria you recorded.",
      ["Exposure", "Review weights and overlap"], ["Tracking", "Compare returns with the index"], ["Structure", "Check for changes to the methodology"])),
] as const;

export function getEtfScene(index: number, locale: string): EtfScene | null {
  if (!Number.isInteger(index) || index < 0 || index >= pt.length) return null;
  const language = locale.toLowerCase().split(/[-_]/, 1)[0];
  return (language === "pt" ? pt : en)[index] ?? null;
}
