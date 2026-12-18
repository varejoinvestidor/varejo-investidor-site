import type { PlatformSlug } from "../../data/platformContent";
import type { Locale } from "../../i18n";
import { localizedPath } from "../../i18n/routing";

import { newPlatformLocaleCopy } from "../../data/newPlatformLocaleCopy";

export const platformHubPath = (locale: Locale) => localizedPath("/plataformas", locale);

export const platformSources: Record<PlatformSlug, string> = {
  "metatrader-5": "https://www.metatrader5.com/en/terminal/help/algotrading/testing",
  ctrader: "https://help.ctrader.com/trading-with-ctrader/depth-of-market/",
  tradingview: "https://www.tradingview.com/support/solutions/43000516466-paper-trading-main-functionality/",
};

type Feature = {
  focus: string;
  use: string;
  caveat: string;
  steps: readonly [string, string, string];
};
type Copy = {
  heading: string;
  intro: string;
  compare: string;
  guide: string;
  best: string;
  limits: string;
  demo: string;
  risk: string;
  sources: string;
  tools: string;
  toolIntro: string;
  cards: Record<PlatformSlug, Feature>;
};

const pt: Copy = {
  heading: "Escolha a plataforma pelo que você precisa fazer.",
  intro: "Compare três formas de analisar o mercado, simular decisões e acompanhar ordens. A plataforma é a interface: os ativos, os custos e a execução dependem da conta, da corretora e, em alguns casos, da fonte de dados.",
  compare: "Compare as três plataformas",
  guide: "Ver guia",
  best: "Melhor ponto de partida",
  limits: "Confira antes de usar",
  demo: "Roteiro para testar sem dinheiro real",
  risk: "Resultados simulados ou de testes históricos não reproduzem necessariamente liquidez, custos ou execução reais e não garantem resultados futuros.",
  sources: "Documentação oficial",
  tools: "Abra a central de ferramentas",
  toolIntro: "Antes de enviar uma ordem, confira a especificação do contrato e estime a perda possível. As calculadoras ajudam no planejamento, mas são estimativas.",
  cards: {
    "metatrader-5": {
      focus: "Ordens e testes históricos",
      use: "Acompanhar ordens e posições em uma conta compatível ou testar um Expert Advisor com o Testador de Estratégias.",
      caveat: "Confirme o servidor da corretora, o símbolo e o tamanho do contrato. A qualidade dos dados e os custos escolhidos afetam o teste.",
      steps: ["Identifique o servidor demo indicado pela corretora e confirme que a conta é de demonstração.", "Selecione um símbolo e compare suas especificações: tamanho de contrato, lote mínimo e tamanho do tick.", "Simule uma ordem e revise o histórico. Se usar um Expert Advisor, registre o período, os custos e as condições do teste."],
    },
    ctrader: {
      focus: "Execução e profundidade",
      use: "Acompanhar o spread e consultar a profundidade de mercado exibida para o símbolo na sua conexão.",
      caveat: "A profundidade exibida não é o livro global do Forex e depende do símbolo e do ambiente de negociação.",
      steps: ["Abra o ambiente de demonstração e identifique o símbolo que quer estudar.", "Compare o spread exibido no painel com a profundidade disponível, sem supor que ela represente todo o mercado.", "Simule ordens a mercado e limitadas e anote as diferenças entre envio, execução e cancelamento."],
    },
    tradingview: {
      focus: "Gráficos e simulação",
      use: "Organizar listas, analisar gráficos e praticar com Paper Trading. A execução real é uma etapa distinta.",
      caveat: "Confira o ticker completo, a bolsa ou fornecedor de dados e se a cotação está atrasada; conexão real exige corretora compatível.",
      steps: ["Monte uma lista de acompanhamento e confirme a fonte da cotação de cada ticker.", "Registre seu cenário no gráfico e simule a decisão com Paper Trading.", "Revise o resultado simulado e confirme custos, integração e dados da conta antes de considerar uma operação real."],
    },
  },
};

const en: Copy = {
  heading: "Choose a platform for the job you need to do.",
  intro: "Compare three ways to read the market, simulate decisions, and manage orders. A platform is the interface: instruments, costs and execution depend on the account, broker and sometimes the data source.",
  compare: "Compare the three platforms",
  guide: "Read guide",
  best: "Best starting point",
  limits: "Check before using",
  demo: "Practice without real money",
  risk: "Simulated or historical results do not necessarily replicate real liquidity, costs or execution and do not guarantee future results.",
  sources: "Official documentation",
  tools: "Open the tools directory",
  toolIntro: "Before sending an order, check the contract specification and estimate the potential loss. The calculators help with planning but provide estimates.",
  cards: {
    "metatrader-5": {
      focus: "Orders and historical testing",
      use: "Manage orders and positions in a compatible account or use the Strategy Tester to test an Expert Advisor.",
      caveat: "Confirm your broker server, symbol and contract size. Data quality and cost assumptions affect a test.",
      steps: ["Find your broker’s demo server and confirm that the account is a demo.", "Select a symbol and check contract size, minimum lot and tick size.", "Simulate an order and review history. If testing an Expert Advisor, record the period, costs and test conditions."],
    },
    ctrader: {
      focus: "Execution and market depth",
      use: "Watch the spread and inspect the market depth displayed for a symbol on your connection.",
      caveat: "Displayed depth is not a global Forex order book; it depends on the symbol and trading environment.",
      steps: ["Open a demo environment and identify the symbol you want to study.", "Compare the spread with the available depth without assuming it reflects the whole market.", "Simulate market and limit orders and note the differences between submission, execution and cancellation."],
    },
    tradingview: {
      focus: "Charts and simulation",
      use: "Organize watchlists, analyze charts and practice with Paper Trading. Live execution is a separate step.",
      caveat: "Check the full ticker, exchange or data provider, and any quotation delay; live execution requires a compatible broker.",
      steps: ["Build a watchlist and check the quote source for each ticker.", "Mark a scenario on the chart and simulate the decision with Paper Trading.", "Review the simulated result and verify costs, connectivity and account data before considering a live trade."],
    },
  },
};

const es: Copy = {
  heading: "Elige la plataforma según lo que necesites hacer.",
  intro: "Compara tres formas de analizar el mercado, simular decisiones y gestionar órdenes. La plataforma es la interfaz: los instrumentos, los costes y la ejecución dependen de la cuenta, del bróker y, en algunos casos, de la fuente de datos.",
  compare: "Compara las tres plataformas",
  guide: "Ver guía",
  best: "Mejor punto de partida",
  limits: "Comprueba antes de usar",
  demo: "Practica sin dinero real",
  risk: "Los resultados simulados o históricos no necesariamente reproducen la liquidez, los costes o la ejecución reales y no garantizan resultados futuros.",
  sources: "Documentación oficial",
  tools: "Abrir el directorio de herramientas",
  toolIntro: "Antes de enviar una orden, comprueba la especificación del contrato y estima la posible pérdida. Las calculadoras facilitan la planificación, pero solo ofrecen estimaciones.",
  cards: {
    "metatrader-5": {
      focus: "Órdenes y pruebas históricas",
      use: "Gestionar órdenes y posiciones en una cuenta compatible o probar un asesor experto con el Probador de Estrategias.",
      caveat: "Confirma el servidor del bróker, el símbolo y el tamaño del contrato. La calidad de los datos y los costes afectan a la prueba.",
      steps: ["Busca el servidor demo de tu bróker y verifica que la cuenta es de demostración.", "Elige un símbolo y comprueba el tamaño del contrato, el lote mínimo y el tamaño del tick.", "Simula una orden y revisa el historial. Si pruebas un asesor experto, registra el periodo, los costes y las condiciones de la prueba."],
    },
    ctrader: {
      focus: "Ejecución y profundidad",
      use: "Seguir el diferencial y consultar la profundidad de mercado que muestra tu conexión para cada símbolo.",
      caveat: "La profundidad mostrada no es un libro global de Forex; depende del símbolo y del entorno de negociación.",
      steps: ["Abre el entorno de demostración e identifica el símbolo que deseas estudiar.", "Compara el diferencial con la profundidad disponible, sin asumir que representa todo el mercado.", "Simula órdenes de mercado y limitadas y anota las diferencias entre envío, ejecución y cancelación."],
    },
    tradingview: {
      focus: "Gráficos y simulación",
      use: "Organizar listas de seguimiento, analizar gráficos y practicar con Paper Trading. La ejecución real es un paso separado.",
      caveat: "Comprueba el símbolo completo, la bolsa o el proveedor de datos y si la cotización tiene retraso; operar en real exige un bróker compatible.",
      steps: ["Crea una lista de seguimiento y confirma la fuente de cada cotización.", "Marca un escenario en el gráfico y simula la decisión con Paper Trading.", "Revisa el resultado simulado y confirma los costes, la integración y los datos antes de considerar una operación real."],
    },
  },
};

export function getPlatformEditorial(locale: Locale): { copy: Copy; copyLocale: "pt" | "en" | "es" | "uk" | "ms" } {
  if (locale === "uk" || locale === "ms") return { copy: newPlatformLocaleCopy[locale].editorial, copyLocale: locale };
  return locale === "pt" ? { copy: pt, copyLocale: "pt" } : locale === "es" ? { copy: es, copyLocale: "es" } : { copy: en, copyLocale: "en" };
}
