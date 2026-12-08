type GuideSection = { title: string; text: string };
type GuideCopy = {
  components: GuideSection[];
  workflow: GuideSection[];
  markets: (GuideSection & { href: string })[];
  uses: (GuideSection & { href: string })[];
  faq: { q: string; a: string }[];
  limits: string[];
};

export const ichimokuFormulaSource = "https://www.tradingview.com/support/solutions/43000589152-ichimoku-cloud/";

export const ichimokuGuide: Record<"pt" | "en", GuideCopy> = {
  pt: {
    components: [
      { title: "Tenkan-sen · conversão (9)", text: "Some a máxima mais alta e a mínima mais baixa dos últimos 9 candles e divida por dois. É a referência mais rápida de equilíbrio, não uma média de fechamentos." },
      { title: "Kijun-sen · linha-base (26)", text: "É o ponto médio entre a máxima mais alta e a mínima mais baixa dos últimos 26 candles. Ajuda a avaliar a distância do preço em relação ao equilíbrio de um período maior." },
      { title: "Senkou Span A · limite da nuvem", text: "É a média entre Tenkan e Kijun, desenhada 26 períodos à frente. Ela compõe uma das bordas da nuvem (Kumo)." },
      { title: "Senkou Span B · limite da nuvem (52)", text: "É o ponto médio entre a máxima mais alta e a mínima mais baixa dos últimos 52 candles, desenhado 26 períodos à frente. Com o Span A, delimita a região da nuvem." },
      { title: "Chikou Span · linha amarela", text: "É o fechamento atual desenhado 26 períodos para trás, não uma média móvel nem um fechamento de 26 candles atrás. Compare essa linha ao preço histórico na mesma posição horizontal." },
    ],
    workflow: [
      { title: "1. Leia a posição do preço", text: "Compare o fechamento com a nuvem na mesma posição do gráfico. Acima sugere contexto de alta; abaixo, de baixa; dentro, transição ou indefinição." },
      { title: "2. Confira a legenda da nuvem", text: "Nesta leitura do Varejo Investidor, azul representa contexto de venda e vermelho, contexto de compra. Outras plataformas podem usar cores diferentes. Uma cor nunca é uma ordem." },
      { title: "3. Compare as referências", text: "Confira Tenkan e Kijun para avaliar o equilíbrio e observe se o Chikou tem espaço diante dos preços históricos. Um cruzamento isolado não confirma a tese." },
      { title: "4. Defina o que invalida a leitura", text: "Considere período gráfico, liquidez, eventos e custos. Se o preço voltar para a nuvem após um rompimento, por exemplo, reavalie a hipótese em vez de manter a direção só pela cor." },
    ],
    markets: [
      { title: "Ações e ETFs", text: "Use candles de uma sessão definida e confirme volume e liquidez. Um balanço divulgado após o fechamento pode provocar um salto na abertura seguinte; uma região que parecia protegida pela nuvem pode ser atravessada de uma vez.", href: "/acoes" },
      { title: "Forex", text: "A liquidez muda entre sessões e pares. Um rompimento no horário de maior negociação não tem as mesmas condições de execução de um rompimento com spread largo no fim da sessão; a nuvem não revela esse custo.", href: "/forex" },
      { title: "Criptoativos", text: "O mercado negocia 24 horas, mas o volume e o spread variam por par e corretora. Um pavio em uma plataforma pouco líquida pode alterar a máxima do candle e deslocar as linhas sem que o movimento apareça nas principais plataformas.", href: "/cripto" },
      { title: "Índices e commodities", text: "Confirme se o gráfico mostra o índice à vista, um futuro ou outro produto. Em petróleo, por exemplo, a troca de vencimento num gráfico contínuo pode criar um salto que não representa uma mudança equivalente no preço do mesmo contrato.", href: "/commodities" },
    ],
    uses: [
      { title: "Formiga · fundamentos", text: "Começa por entender candles, tendência, suporte e resistência. O objetivo é ler o gráfico, não operar por cor.", href: "/nivel-formiga" },
      { title: "Lobo · método operacional", text: "Compara hipóteses em diferentes períodos e treina confirmação, ponto de invalidação e gestão de risco antes de qualquer decisão.", href: "/nivel-lobo" },
      { title: "Harpia · visão avançada", text: "Relaciona a leitura técnica com liquidez, cenário macro e exposição da carteira. O gráfico ajuda a formular perguntas; não substitui a estratégia patrimonial.", href: "/nivel-harpia" },
      { title: "Research e Elite · contexto de mercado", text: "O Ichimoku pode ajudar a explicar o contexto técnico de uma análise. Não é a única base de um cenário, nem deve ser presumido como gatilho de todos os sinais.", href: "/sinais" },
      { title: "Select · estrutura operacional", text: "Para quem avalia uma solução operacional, o indicador ajuda a entender leitura de tendência e risco. As regras de execução dependem da estratégia e das condições aplicáveis ao serviço.", href: "/select" },
      { title: "Private · arquitetura patrimonial", text: "A leitura técnica pode complementar o acompanhamento de um ativo. Alocação e proteção patrimonial dependem de objetivos, horizonte, liquidez e risco, não da cor da nuvem.", href: "/private" },
      { title: "Mentorias e consultorias · aplicação guiada", text: "O indicador pode servir como estudo de caso para treinar a leitura e a revisão de decisões, conforme o objetivo e o escopo do atendimento.", href: "/servicos" },
    ],
    faq: [
      { q: "Preciso usar outro indicador com o Ichimoku?", a: "Não. Na metodologia do Varejo Investidor, o Ichimoku é um sistema técnico completo por si só: preço e nuvem situam a tendência e as regiões de suporte e resistência; Tenkan e Kijun mostram o equilíbrio em duas janelas; Chikou compara o fechamento atual com o preço histórico. Outro indicador é opcional. Contexto de mercado e gestão de risco continuam indispensáveis." },
      { q: "Qual a diferença entre um indicador e uma média móvel?", a: "Indicador é qualquer cálculo aplicado aos dados do mercado para ajudar na leitura. Média móvel é um tipo de indicador que suaviza uma série, normalmente os fechamentos. O Ichimoku combina referências de equilíbrio e deslocamentos no tempo em um só sistema." },
      { q: "Qual é a diferença entre média móvel simples e exponencial?", a: "A média móvel simples dá o mesmo peso aos dados da janela. A exponencial dá mais peso aos dados recentes e normalmente reage mais rápido. Nenhuma delas é necessária para calcular ou usar o Ichimoku." },
      { q: "Tenkan e Kijun são médias móveis tradicionais?", a: "Não. A Tenkan vermelha é o ponto médio entre máxima e mínima de 9 candles; a Kijun azul usa os extremos de 26. Nenhuma calcula a média dos fechamentos. Elas podem ficar planas enquanto os extremos da janela não mudam." },
      { q: "O que significa uma Kijun plana?", a: "O ponto médio dos extremos permaneceu no mesmo nível. Isso marca uma referência de equilíbrio, mas não garante que o preço vai voltar até ela." },
      { q: "Qual a diferença entre a linha Kijun azul e a nuvem azul?", a: "A Kijun é uma única linha calculada sobre 26 candles. A nuvem é a região entre Senkou Span A e B; no padrão Varejo, ela fica azul quando representa contexto vendedor. São elementos diferentes." },
      { q: "Que período gráfico devo usar?", a: "Os parâmetros contam candles: 26 candles no gráfico de 1 hora não representam o mesmo horizonte que 26 no diário. Escolha o período pelo objetivo da análise e compare com um período maior quando precisar entender o contexto." },
      { q: "O que significa a configuração 9/26/52/26?", a: "São as janelas da Tenkan (9), da Kijun (26) e do Span B (52), mais o deslocamento de 26 períodos. O Span A e o Span B vão à frente; o Chikou vai para trás. Os períodos são candles, não dias necessariamente." },
      { q: "A nuvem azul manda vender e a vermelha manda comprar?", a: "Não. No padrão visual deste guia, azul indica contexto de venda e vermelho indica contexto de compra. Outras paletas são possíveis, e mesmo no padrão do Varejo uma cor isolada não define entrada ou saída." },
      { q: "A nuvem desenhada à frente prevê o preço?", a: "Não. O deslocamento muda o lugar em que os pontos são exibidos. Eles continuam calculados a partir de dados atuais e passados." },
      { q: "Chikou é uma média móvel?", a: "Não. A linha amarela exibe o fechamento atual 26 períodos atrás. Sua leitura confronta o fechamento de hoje com a estrutura de preços desenhada naquele ponto histórico." },
      { q: "Por que meu gráfico ficou diferente?", a: "Confira ativo, período, fonte de preços, sessão, parâmetros, deslocamento e legenda. Cores personalizadas podem mudar a aparência sem mudar a fórmula." },
    ],
    limits: [
      "Em mercados laterais, cruzamentos repetidos podem alternar o viés sem formar tendência.",
      "Após um salto de preço ou uma notícia, as linhas podem reagir com atraso; inclua custos, liquidez e risco de execução na análise.",
      "As regiões da nuvem não são pisos ou tetos garantidos, e o indicador não estima a probabilidade de sucesso de uma operação.",
      "Ao testar uma regra, use apenas dados que já seriam conhecidos no momento da decisão. Deslocamento visual não é informação futura.",
    ],
  },
  en: {
    components: [
      { title: "Tenkan-sen · conversion line (9)", text: "Add the highest high and lowest low of the last 9 candles and divide by two. It is the faster equilibrium reference, not an average of closing prices." },
      { title: "Kijun-sen · base line (26)", text: "The midpoint of the highest high and lowest low over the last 26 candles. It helps assess how far price has moved from a longer-window equilibrium reference." },
      { title: "Senkou Span A · cloud boundary", text: "The average of Tenkan and Kijun, plotted 26 periods ahead. It forms one edge of the cloud (Kumo)." },
      { title: "Senkou Span B · cloud boundary (52)", text: "The midpoint of the highest high and lowest low over the last 52 candles, plotted 26 periods ahead. Together with Span A, it defines the cloud region." },
      { title: "Chikou Span · yellow line", text: "The current close is plotted 26 periods back; this is not a moving average or the close from 26 candles ago. Compare it with historical price at the same horizontal position." },
    ],
    workflow: [
      { title: "1. Read where price is", text: "Compare the close with the cloud at the same point on the chart. Above suggests bullish context; below suggests bearish context; inside suggests transition or uncertainty." },
      { title: "2. Check the cloud legend", text: "In this Varejo Investidor guide, blue marks selling context and red marks buying context. Other platforms can use different colors. Color alone is never an order." },
      { title: "3. Compare the references", text: "Check Tenkan and Kijun for equilibrium, and see whether Chikou has room relative to historical price. A crossover on its own does not confirm a hypothesis." },
      { title: "4. Define what invalidates the idea", text: "Account for timeframe, liquidity, events and costs. If price moves back into the cloud after a breakout, for example, revisit the hypothesis rather than relying solely on color." },
    ],
    markets: [
      { title: "Stocks and ETFs", text: "Use candles from a defined session and check volume and liquidity. Earnings released after the close can trigger a gap at the next open, taking price through a cloud boundary without trading at intermediate levels.", href: "/acoes" },
      { title: "Forex", text: "Liquidity varies by session and pair. A breakout during active trading and one during a wide-spread period near the session close do not have the same execution conditions; the cloud does not show that cost.", href: "/forex" },
      { title: "Cryptoassets", text: "Trading runs around the clock, but volume and spreads vary by pair and exchange. A wick on a thin venue can change a candle high and move indicator lines even if the move never appears on the most active venues.", href: "/cripto" },
      { title: "Indices and commodities", text: "Check whether the chart shows the cash index, a futures contract or another product. In oil, for example, switching expiries on a continuous chart can create a gap that does not reflect an equivalent move in the same contract.", href: "/commodities" },
    ],
    uses: [
      { title: "Formiga · foundations", text: "Begin with candles, trends, support and resistance. The goal is to read the chart, not to trade on color.", href: "/nivel-formiga" },
      { title: "Lobo · operational method", text: "Compare hypotheses across timeframes and practice confirmation, invalidation and risk management before making a decision.", href: "/nivel-lobo" },
      { title: "Harpia · advanced perspective", text: "Connect the technical picture with liquidity, macro conditions and portfolio exposure. Use the chart to frame questions, not to replace a wealth strategy.", href: "/nivel-harpia" },
      { title: "Research and Elite · market context", text: "Ichimoku can help explain the technical context of an analysis. It is not the only input and should not be assumed to trigger every signal.", href: "/sinais" },
      { title: "Select · operational structure", text: "If you are assessing an operational service, the indicator can help explain trend and risk. Execution rules depend on the strategy and terms that apply to the service.", href: "/select" },
      { title: "Private · wealth architecture", text: "The technical picture can supplement monitoring of an asset. Allocation and protection depend on goals, horizon, liquidity and risk, not on cloud color.", href: "/private" },
      { title: "Mentoring and consulting · guided practice", text: "The indicator can be a case study for learning how to interpret the chart and review decisions, depending on the purpose and scope of the engagement.", href: "/servicos" },
    ],
    faq: [
      { q: "Do I need another indicator alongside Ichimoku?", a: "No. In Varejo Investidor's methodology, Ichimoku is a self-contained technical system: price and the cloud frame trend, support and resistance; Tenkan and Kijun show equilibrium over two windows; Chikou compares the current close with historical price. Extra indicators are optional. Market context and risk management still matter." },
      { q: "How does a moving average differ from an indicator?", a: "An indicator is a calculation applied to market data. A moving average is one kind of indicator that smooths a series, usually closing prices. Ichimoku combines several equilibrium references and time shifts into one system." },
      { q: "How do a simple and an exponential moving average differ?", a: "A simple moving average gives each observation in its window equal weight. An exponential moving average gives more weight to recent observations and generally reacts faster. Neither is required to calculate or use Ichimoku." },
      { q: "Are Tenkan and Kijun traditional moving averages?", a: "No. The red Tenkan is the midpoint of the highest high and lowest low over nine candles. The blue Kijun uses 26 candles. Neither averages closing prices, and each can stay flat while the range extremes remain unchanged." },
      { q: "What does a flat Kijun mean?", a: "The midpoint of the range has not moved. This marks an equilibrium reference, not a guarantee that price will return to it." },
      { q: "How is the blue Kijun line different from the blue cloud?", a: "Kijun is a single line calculated over 26 candles. The cloud is the space between Senkou Span A and B, shown in blue in the Varejo palette for selling context. They are distinct elements." },
      { q: "Which chart timeframe should I use?", a: "Settings count candles: 26 hourly candles represent a different horizon from 26 daily candles. Choose a timeframe that fits your goal and check a higher timeframe when you need broader context." },
      { q: "What does the 9/26/52/26 setting mean?", a: "It specifies the Tenkan (9), Kijun (26) and Span B (52) lookback windows and a 26-period displacement. Spans A and B are plotted ahead; Chikou is plotted back. Periods are candles, not necessarily days." },
      { q: "Does a blue cloud tell me to sell and a red cloud tell me to buy?", a: "No. In this guide blue illustrates selling context and red illustrates buying context. Other palettes are possible, and even in the Varejo palette color alone does not define an entry or exit." },
      { q: "Can a cloud plotted ahead predict the price?", a: "No. Displacement changes where the points appear. The calculation still uses information from the current and previous candles." },
      { q: "Is Chikou a moving average?", a: "No. The yellow line shows the current close 26 periods back. Compare today's close with the historical price structure at that position." },
      { q: "Why does my chart look different?", a: "Check the asset, timeframe, data source, session, settings, displacement and legend. Custom colors can change the appearance without changing the formula." },
    ],
    limits: [
      "In sideways markets, repeated crossovers can flip the apparent bias without a trend forming.",
      "After a gap or news event, the lines can adjust with a delay; factor costs, liquidity and execution risk into the analysis.",
      "Cloud boundaries are not guaranteed floors or ceilings, and the indicator does not estimate the probability of a successful trade.",
      "Only use data that would have been known at the time of a backtested decision: visual displacement is not future information.",
    ],
  },
};
