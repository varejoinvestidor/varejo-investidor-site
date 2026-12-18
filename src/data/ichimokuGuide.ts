import type { IchimokuLang } from "./ichimokuRolloutUi";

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

export const ichimokuGuide: Record<IchimokuLang, GuideCopy> = {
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
  uk: {
    "components": [
      {
        "title": "Tenkan-sen · лінія перетворення (9)",
        "text": "Додайте найвищий максимум і найнижчий мінімум за останні 9 свічок і поділіть на два. Це найшвидший орієнтир рівноваги, а не середнє цін закриття."
      },
      {
        "title": "Kijun-sen · базова лінія (26)",
        "text": "Це середина між найвищим максимумом і найнижчим мінімумом за останні 26 свічок. Вона допомагає оцінити, як далеко ціна від рівноваги за довший період."
      },
      {
        "title": "Senkou Span A · межа хмари",
        "text": "Середнє Tenkan і Kijun, відкладене на 26 періодів уперед. Утворює одну межу хмари Kumo."
      },
      {
        "title": "Senkou Span B · межа хмари (52)",
        "text": "Середина між найвищим максимумом і найнижчим мінімумом за 52 свічки, відкладена на 26 періодів уперед. Разом зі Span A окреслює хмару."
      },
      {
        "title": "Chikou Span · жовта лінія",
        "text": "Ціна поточного закриття, відкладена на 26 періодів назад. Це не ковзна середня і не ціна закриття 26 свічок тому. Порівнюйте цю лінію з історичною ціною в тій самій точці часу."
      }
    ],
    "workflow": [
      {
        "title": "1. Визначте положення ціни",
        "text": "Порівняйте ціну закриття з хмарою в тій самій точці графіка. Над хмарою можливий висхідний контекст, під хмарою — низхідний, усередині — перехід або невизначеність."
      },
      {
        "title": "2. Перевірте легенду хмари",
        "text": "У Varejo Investidor синій колір означає контекст продажу, а червоний — купівлі. Інші платформи можуть мати іншу палітру. Колір не є наказом."
      },
      {
        "title": "3. Зіставте орієнтири",
        "text": "Порівняйте Tenkan і Kijun, щоб оцінити рівновагу. Зверніть увагу, чи є простір між Chikou й історичними цінами. Один перетин не підтверджує гіпотезу."
      },
      {
        "title": "4. Визначте, що спростує припущення",
        "text": "Урахуйте інтервал графіка, ліквідність, події й витрати. Якщо після пробою ціна повертається в хмару, перегляньте гіпотезу, а не покладайтеся на колір."
      }
    ],
    "markets": [
      {
        "title": "Акції та ETF",
        "text": "Використовуйте свічки визначеної сесії й перевіряйте обсяг торгів та ліквідність. Звіт після закриття може спричинити розрив на відкритті й перенести ціну через межу хмари без проміжних угод.",
        "href": "/acoes"
      },
      {
        "title": "Forex",
        "text": "Ліквідність залежить від сесії й валютної пари. Пробій за активної торгівлі й пробій наприкінці сесії з широким спредом мають різні умови виконання. Хмара цих витрат не показує.",
        "href": "/forex"
      },
      {
        "title": "Криптоактиви",
        "text": "Ринок працює цілодобово, але обсяг і спред залежать від пари й майданчика. Довга тінь свічки на неліквідному майданчику може змінити її максимум і лінії індикатора, хоча на інших біржах такого руху немає.",
        "href": "/cripto"
      },
      {
        "title": "Індекси та сировинні товари",
        "text": "Перевірте, чи графік показує спотовий індекс, ф’ючерс або інший продукт. Наприклад, на безперервному графіку нафти заміна контракту може створити розрив, якого не було в межах одного контракту.",
        "href": "/commodities"
      }
    ],
    "uses": [
      {
        "title": "Formiga · основи",
        "text": "Почніть зі свічок, тренду, підтримки й опору. Мета — навчитися читати графік, а не торгувати за кольором.",
        "href": "/nivel-formiga"
      },
      {
        "title": "Lobo · метод роботи",
        "text": "Порівнюйте гіпотези на різних інтервалах і відпрацьовуйте підтвердження, умови спростування та управління ризиком до ухвалення рішення.",
        "href": "/nivel-lobo"
      },
      {
        "title": "Harpia · поглиблений рівень",
        "text": "Зіставляйте технічну картину з ліквідністю, макроекономікою та ризиками портфеля. Графік допомагає ставити запитання, а не замінює стратегію управління капіталом.",
        "href": "/nivel-harpia"
      },
      {
        "title": "Research і Elite · контекст ринку",
        "text": "Ichimoku може пояснити технічний контекст аналізу. Це не єдина основа сценарію, і не слід вважати його джерелом кожного сигналу.",
        "href": "/sinais"
      },
      {
        "title": "Select · організація торгівлі",
        "text": "Індикатор допомагає зрозуміти оцінку тренду й ризику. Правила виконання залежать від стратегії та умов послуги.",
        "href": "/select"
      },
      {
        "title": "Private · управління капіталом",
        "text": "Технічна картина може доповнити спостереження за активом. Розподіл і захист капіталу визначають цілі, горизонт, ліквідність і ризик, а не колір хмари.",
        "href": "/private"
      },
      {
        "title": "Наставництво й консультування · практикум",
        "text": "Індикатор можна використовувати як навчальний приклад для читання графіків і перегляду рішень залежно від мети й меж консультації.",
        "href": "/servicos"
      }
    ],
    "faq": [
      {
        "q": "Чи потрібен інший індикатор разом з Ichimoku?",
        "a": "Ні. У методиці Varejo Investidor це самодостатня технічна система. Ціна й хмара показують контекст тренду, підтримки та опору. Tenkan і Kijun показують рівновагу на двох відрізках, а Chikou порівнює поточне закриття з історичною ціною. Контекст і управління ризиком залишаються необхідними."
      },
      {
        "q": "Чим ковзна середня відрізняється від індикатора?",
        "a": "Індикатор — розрахунок на ринкових даних. Ковзна середня — один із таких індикаторів, який згладжує ряд, зазвичай ціни закриття. Ichimoku поєднує орієнтири рівноваги й зсуви в часі."
      },
      {
        "q": "Чим відрізняються проста й експоненціальна ковзні середні?",
        "a": "Проста надає однакову вагу всім даним у вікні. Експоненціальна надає більшу вагу новим даним і зазвичай реагує швидше. Жодна з них не потрібна для обчислення Ichimoku."
      },
      {
        "q": "Чи Tenkan і Kijun є звичайними ковзними середніми?",
        "a": "Ні. Червона Tenkan — середина між максимумом і мінімумом за 9 свічок, синя Kijun бере крайні значення за 26. Жодна не усереднює ціни закриття; обидві можуть бути пласкими, поки межі діапазону не змінюються."
      },
      {
        "q": "Що означає пласка Kijun?",
        "a": "Середина діапазону не змінилася. Це орієнтир рівноваги, а не гарантія повернення ціни."
      },
      {
        "q": "Чим синя Kijun відрізняється від синьої хмари?",
        "a": "Kijun — одна лінія, розрахована за 26 свічками. Хмара — ділянка між Senkou Span A і B, що в палітрі Varejo стає синьою за контексту продажу."
      },
      {
        "q": "Який інтервал графіка обрати?",
        "a": "Налаштування рахують свічки: 26 годинних і 26 денних свічок — різні горизонти. Оберіть інтервал за метою й за потреби перевірте ширший контекст на довшому інтервалі."
      },
      {
        "q": "Що означає налаштування 9/26/52/26?",
        "a": "Tenkan розрахована за 9, Kijun за 26 і Span B за 52 свічками. Зсув становить 26 періодів: Span A і B уперед, Chikou назад. Періоди — свічки, а не обов’язково дні."
      },
      {
        "q": "Чи синя хмара наказує продавати, а червона купувати?",
        "a": "Ні. Це кольори для контексту продажу й купівлі відповідно. Інші палітри можливі, а сам колір не визначає входу чи виходу."
      },
      {
        "q": "Чи хмара попереду прогнозує ціну?",
        "a": "Ні. Зсув змінює місце відображення, а розрахунок використовує тільки поточні та історичні дані."
      },
      {
        "q": "Чи Chikou є ковзною середньою?",
        "a": "Ні. Жовта лінія показує поточне закриття, відкладене на 26 періодів назад. Порівняйте його з історичною структурою ціни в цій точці."
      },
      {
        "q": "Чому мій графік інший?",
        "a": "Перевірте актив, інтервал, джерело цін, сесію, параметри, зсув і легенду. Зміна кольорів не змінює формул."
      }
    ],
    "limits": [
      "У боковому ринку повторні перетини можуть змінювати прочитання без формування тренду.",
      "Після цінового розриву або новини лінії можуть реагувати із запізненням. Ураховуйте витрати, ліквідність і ризик виконання угод.",
      "Межі хмари не гарантують підтримку чи опір, і індикатор не обчислює ймовірність успіху угоди.",
      "Перевіряючи правило на історії, використовуйте тільки відомі на момент рішення дані. Зсув на графіку не дає інформації про майбутнє."
    ]
  },
  ms: {
    "components": [
      {
        "title": "Tenkan-sen · garis penukaran (9)",
        "text": "Jumlahkan harga tertinggi dan terendah dalam 9 batang lilin terakhir, kemudian bahagi dua. Ini rujukan keseimbangan yang paling pantas, bukan purata harga penutup."
      },
      {
        "title": "Kijun-sen · garis asas (26)",
        "text": "Titik tengah antara harga tertinggi dan terendah dalam 26 batang lilin terakhir. Ia membantu mengukur jarak harga daripada keseimbangan bagi tempoh lebih panjang."
      },
      {
        "title": "Senkou Span A · sempadan awan",
        "text": "Purata Tenkan dan Kijun diplot 26 tempoh ke hadapan. Ia membentuk satu sempadan awan Kumo."
      },
      {
        "title": "Senkou Span B · sempadan awan (52)",
        "text": "Titik tengah antara harga tertinggi dan terendah dalam 52 batang lilin terakhir, diplot 26 tempoh ke hadapan. Bersama Span A, ia membentuk julat awan."
      },
      {
        "title": "Chikou Span · garis kuning",
        "text": "Harga penutup semasa diplot 26 tempoh ke belakang. Ini bukan purata bergerak atau harga penutup 26 batang lilin yang lalu. Bandingkan dengan harga lampau pada titik masa yang sama."
      }
    ],
    "workflow": [
      {
        "title": "1. Lihat kedudukan harga",
        "text": "Bandingkan harga penutup dengan awan pada titik masa yang sama. Di atas awan mencadangkan konteks kenaikan; di bawah, penurunan; di dalam, peralihan atau ketidakpastian."
      },
      {
        "title": "2. Rujuk petunjuk warna awan",
        "text": "Dalam panduan Varejo Investidor, biru menandakan konteks jualan dan merah konteks belian. Platform lain mungkin menggunakan warna berbeza. Warna semata-mata bukan arahan dagangan."
      },
      {
        "title": "3. Bandingkan rujukan",
        "text": "Bandingkan Tenkan dan Kijun untuk menilai keseimbangan. Lihat juga sama ada Chikou terpisah daripada harga lampau. Satu persilangan tidak mengesahkan hipotesis."
      },
      {
        "title": "4. Tentukan perkara yang menafikan hipotesis",
        "text": "Ambil kira tempoh carta, kecairan, peristiwa dan kos. Jika harga menembusi awan lalu masuk semula, nilai semula hipotesis dan jangan bergantung pada warna sahaja."
      }
    ],
    "markets": [
      {
        "title": "Saham dan ETF",
        "text": "Gunakan batang lilin bagi sesi yang jelas dan semak volum serta kecairan. Laporan pendapatan selepas penutupan boleh menyebabkan jurang harga pada pembukaan berikutnya hingga harga melepasi awan tanpa urus niaga di aras pertengahan.",
        "href": "/acoes"
      },
      {
        "title": "Forex",
        "text": "Kecairan berubah mengikut sesi dan pasangan. Penembusan ketika dagangan aktif dan ketika jurang bida-tawar melebar sebelum sesi tamat mempunyai keadaan pelaksanaan yang berbeza. Awan tidak menunjukkan kos tersebut.",
        "href": "/forex"
      },
      {
        "title": "Aset kripto",
        "text": "Dagangan berjalan sepanjang masa, tetapi volum dan jurang harga berbeza mengikut pasangan serta platform. Sumbu pada platform yang kurang cair boleh mengubah harga tertinggi dan garis penunjuk walaupun pergerakan itu tidak muncul pada platform utama.",
        "href": "/cripto"
      },
      {
        "title": "Indeks dan komoditi",
        "text": "Semak sama ada carta menunjukkan indeks lani, kontrak niaga hadapan atau produk lain. Untuk minyak, pertukaran kontrak pada carta berterusan boleh menghasilkan jurang yang tidak mencerminkan perubahan setara dalam kontrak yang sama.",
        "href": "/commodities"
      }
    ],
    "uses": [
      {
        "title": "Formiga · asas",
        "text": "Mulakan dengan batang lilin, trend, sokongan dan rintangan. Matlamatnya membaca carta, bukan berdagang mengikut warna.",
        "href": "/nivel-formiga"
      },
      {
        "title": "Lobo · kaedah dagangan",
        "text": "Bandingkan hipotesis antara tempoh carta dan latih penilaian pengesahan, syarat pembatalan serta pengurusan risiko sebelum membuat keputusan.",
        "href": "/nivel-lobo"
      },
      {
        "title": "Harpia · perspektif lanjutan",
        "text": "Hubungkan bacaan teknikal dengan kecairan, keadaan makro dan pendedahan portfolio. Carta membantu membentuk soalan, bukan menggantikan strategi kekayaan.",
        "href": "/nivel-harpia"
      },
      {
        "title": "Penyelidikan dan Elite · konteks pasaran",
        "text": "Ichimoku boleh membantu menjelaskan konteks teknikal analisis. Ia bukan satu-satunya asas senario, dan tidak semestinya mencetuskan setiap isyarat.",
        "href": "/sinais"
      },
      {
        "title": "Select · struktur dagangan",
        "text": "Jika menilai perkhidmatan dagangan, penunjuk boleh membantu menerangkan trend dan risiko. Peraturan pelaksanaan bergantung pada strategi dan syarat perkhidmatan.",
        "href": "/select"
      },
      {
        "title": "Private · pengurusan kekayaan",
        "text": "Analisis teknikal boleh melengkapkan pemantauan aset. Peruntukan dan perlindungan kekayaan bergantung pada sasaran, tempoh, kecairan dan risiko, bukan warna awan.",
        "href": "/private"
      },
      {
        "title": "Bimbingan dan perundingan · latihan berpandu",
        "text": "Penunjuk ini boleh dijadikan kajian kes untuk melatih bacaan carta dan semakan keputusan mengikut tujuan serta skop perkhidmatan.",
        "href": "/servicos"
      }
    ],
    "faq": [
      {
        "q": "Adakah Ichimoku memerlukan penunjuk lain?",
        "a": "Tidak. Dalam pendekatan Varejo Investidor, Ichimoku ialah satu sistem teknikal tersendiri. Harga dan awan memberi konteks trend, sokongan dan rintangan; Tenkan dan Kijun menunjukkan keseimbangan dua tempoh; Chikou membandingkan harga penutup semasa dengan harga lampau. Konteks pasaran dan pengurusan risiko tetap penting."
      },
      {
        "q": "Apakah perbezaan antara purata bergerak dengan penunjuk?",
        "a": "Penunjuk ialah pengiraan pada data pasaran. Purata bergerak ialah sejenis penunjuk yang melicinkan siri, lazimnya harga penutup. Ichimoku menggabungkan beberapa rujukan keseimbangan dan anjakan masa."
      },
      {
        "q": "Apakah bezanya purata bergerak mudah dan eksponen?",
        "a": "Purata mudah memberi pemberat yang sama kepada semua nilai. Purata eksponen memberi pemberat lebih kepada data terkini dan lazimnya bertindak lebih pantas. Kedua-duanya tidak diperlukan untuk mengira Ichimoku."
      },
      {
        "q": "Adakah Tenkan dan Kijun purata bergerak tradisional?",
        "a": "Tidak. Tenkan merah menggunakan titik tengah harga tertinggi dan terendah 9 batang lilin; Kijun biru menggunakan 26. Kedua-duanya bukan purata harga penutup dan boleh mendatar selagi had julat tidak berubah."
      },
      {
        "q": "Apakah maksud Kijun mendatar?",
        "a": "Titik tengah julat belum berubah. Ini rujukan keseimbangan, bukan jaminan harga akan kembali ke aras itu."
      },
      {
        "q": "Apakah bezanya Kijun biru dengan awan biru?",
        "a": "Kijun ialah satu garis yang dikira bagi 26 batang lilin. Awan ialah kawasan antara Senkou Span A dan B. Dalam palet Varejo, warna biru menandakan konteks jualan."
      },
      {
        "q": "Tempoh carta mana patut digunakan?",
        "a": "Tetapan mengira batang lilin: 26 batang lilin sejam meliputi tempoh berbeza daripada 26 batang lilin harian. Pilih mengikut tujuan dan semak tempoh lebih panjang jika perlu melihat konteks."
      },
      {
        "q": "Apakah maksud tetapan 9/26/52/26?",
        "a": "Ini ialah tetingkap Tenkan (9), Kijun (26) dan Span B (52), serta anjakan 26 tempoh. Span A dan B diplot ke hadapan, manakala Chikou ke belakang. Tempoh merujuk batang lilin, bukan semestinya hari."
      },
      {
        "q": "Adakah awan biru bermaksud perlu menjual dan awan merah perlu membeli?",
        "a": "Tidak. Dalam panduan ini, biru menggambarkan konteks jualan dan merah konteks belian. Platform lain mungkin menggunakan warna lain. Warna sahaja tidak menentukan kemasukan atau keluar."
      },
      {
        "q": "Bolehkah awan yang diplot ke hadapan meramal harga?",
        "a": "Tidak. Anjakan hanya mengubah tempat titik dipaparkan. Pengiraan tetap menggunakan data semasa dan lampau."
      },
      {
        "q": "Adakah Chikou purata bergerak?",
        "a": "Tidak. Garis kuning menunjukkan harga penutup semasa 26 tempoh ke belakang. Bandingkan harga penutup semasa dengan struktur harga lampau pada kedudukan itu."
      },
      {
        "q": "Mengapakah carta saya berbeza?",
        "a": "Semak aset, tempoh, sumber data, sesi, tetapan, anjakan dan petunjuk. Warna tersuai boleh mengubah rupa tanpa mengubah formula."
      }
    ],
    "limits": [
      "Dalam pasaran mendatar, persilangan berulang boleh menukar bacaan tanpa membentuk trend.",
      "Selepas jurang harga atau berita, garis mungkin lambat bertindak. Ambil kira kos, kecairan dan risiko pelaksanaan.",
      "Sempadan awan bukan sokongan atau rintangan yang terjamin, dan penunjuk tidak menganggarkan kebarangkalian kejayaan urus niaga.",
      "Apabila menguji peraturan pada data lampau, gunakan maklumat yang sudah tersedia pada masa keputusan. Anjakan pada carta bukan maklumat masa depan."
    ]
  },
};
