import { localizedPath } from "../i18n/routing";
import { signalsPublicRolloutSeo } from "../data/signalsPublicRolloutSeo";

type SeoCopy = { title: string; description: string };

const pt = {
  "/canais-whatsapp": {
    title: "Canais oficiais no WhatsApp | Varejo Investidor",
    description: "Escolha seu idioma e conheça os canais Formiga e Lobo do Varejo Investidor no WhatsApp.",
  },
  "/ferramentas": {
    title: "Ferramentas para investidores | Varejo Investidor",
    description: "Explore as calculadoras Forex e de juros compostos, o Raio-X da Carteira Global e o calendário econômico.",
  },
  "/plataformas": {
    title: "Plataformas de negociação | Varejo Investidor",
    description: "Compare MetaTrader 5, cTrader e TradingView e conheça os primeiros passos de cada plataforma.",
  },
  "/": {
    title: "Varejo Investidor | Educação, mercados e patrimônio",
    description:
      "Ecossistema internacional de educação financeira, formação de investidores, inteligência de mercado e construção patrimonial.",
  },
  "/educacao": {
    title: "Formação Varejo Investidor | Educação financeira",
    description:
      "Formação em 15 níveis, de Formiga a Harpia: educação financeira, análise técnica, gestão de risco e leitura de mercados globais.",
  },
  "/sinais": {
    title: "Research Elite | Sinais e leitura de mercado",
    description:
      "Research com sinais, contexto de mercado e estrutura operacional da Varejo Investidor para Forex, ouro, índices e cripto.",
  },
  "/servicos": {
    title: "Serviços | Varejo Investidor",
    description:
      "Serviços do ecossistema Varejo Investidor, da formação e do research às estruturas Select e Private.",
  },
  "/sobre": {
    title: "Sobre a Varejo Investidor",
    description:
      "Desde 2018, a Varejo Investidor une educação, leitura de mercado e visão patrimonial para o investidor de varejo no mercado global.",
  },
  "/select": {
    title: "Varejo Investidor Select",
    description: "Select é a estrutura operacional do ecossistema Varejo Investidor para quem busca processo e acompanhamento.",
  },
  "/private": {
    title: "Varejo Investidor Private",
    description: "Private é a camada patrimonial do ecossistema Varejo Investidor, voltada à estrutura e à visão de longo prazo.",
  },
  "/partners": {
    title: "Partnership | Varejo Investidor",
    description: "O Partnership é a jornada de afiliados, líderes e sócios estratégicos da Varejo Investidor.",
  },
  "/nivel-formiga": {
    title: "Nível Formiga | Formação Varejo Investidor",
    description: "Formiga é a base da Formação Varejo Investidor: organização financeira, primeiros mercados e disciplina.",
  },
  "/nivel-lobo": {
    title: "Nível Lobo | Formação Varejo Investidor",
    description: "Lobo aprofunda leitura de mercado, operação, risco e posicionamento na Formação Varejo Investidor.",
  },
  "/nivel-harpia": {
    title: "Nível Harpia | Formação Varejo Investidor",
    description: "Harpia é a etapa de visão global, patrimônio e estrutura internacional da Formação Varejo Investidor.",
  },
  "/ouro": {
    title: "Análise do ouro | Varejo Investidor",
    description: "Leitura do mercado de ouro no contexto global, com a metodologia educacional da Varejo Investidor.",
  },
  "/forex": {
    title: "Mercado Forex | Varejo Investidor",
    description: "Como a Varejo Investidor apresenta o mercado Forex dentro da formação e da leitura de mercados globais.",
  },
  "/petroleo": {
    title: "Mercado de petróleo | Varejo Investidor",
    description: "Contexto do mercado de petróleo na leitura de mercados globais da Varejo Investidor.",
  },
  "/cripto": {
    title: "Criptomoedas | Varejo Investidor",
    description: "Criptomoedas no ecossistema Varejo Investidor: formação, risco e leitura de mercado.",
  },
  "/acoes": {
    title: "Ações | Varejo Investidor",
    description: "Ações e mercados globais na formação e na leitura de mercado da Varejo Investidor.",
  },
  "/relatorio-elite": {
    title: "Relatório Elite | Varejo Investidor",
    description: "Histórico e leitura dos relatórios Elite da Varejo Investidor.",
  },
} satisfies Record<string, SeoCopy>;

const en: Record<keyof typeof pt, SeoCopy> = {
  "/canais-whatsapp": {
    title: "Official WhatsApp channels | Varejo Investidor",
    description: "Choose your language and find the Ant and Wolf channels on WhatsApp.",
  },
  "/ferramentas": {
    title: "Investor tools | Varejo Investidor",
    description: "Explore Forex and compound interest calculators, a Global Portfolio X-Ray and the economic calendar.",
  },
  "/plataformas": {
    title: "Trading platforms | Varejo Investidor",
    description: "Compare MetaTrader 5, cTrader and TradingView and learn how to get started with each.",
  },
  "/": {
    title: "Varejo Investidor | Education, markets and wealth",
    description: "An international ecosystem for financial education, investor training, market intelligence and long-term wealth building.",
  },
  "/educacao": {
    title: "Varejo Investidor Training | Financial education",
    description: "A 15-level path, from Ant to Harpy: financial education, technical analysis, risk and global markets.",
  },
  "/sinais": {
    title: "Elite Research | Market signals",
    description: "Elite Research with market context and an operating structure for Forex, gold, indices and crypto.",
  },
  "/servicos": {
    title: "Services | Varejo Investidor",
    description: "Services across the Varejo Investidor ecosystem, from training and research to Select and Private.",
  },
  "/sobre": {
    title: "About Varejo Investidor",
    description: "Since 2018, Varejo Investidor has combined education, market reading and a long-term view for retail investors.",
  },
  "/select": {
    title: "Varejo Investidor Select",
    description: "Select is the operating layer of the Varejo Investidor ecosystem.",
  },
  "/private": {
    title: "Varejo Investidor Private",
    description: "Private is the wealth layer of the Varejo Investidor ecosystem.",
  },
  "/partners": {
    title: "Partnership | Varejo Investidor",
    description: "The Partnership is the merit-based path for affiliates, leaders and strategic partners.",
  },
  "/nivel-formiga": {
    title: "Ant level | Varejo Investidor Training",
    description: "Ant is the foundation: financial organization, first markets and discipline.",
  },
  "/nivel-lobo": {
    title: "Wolf level | Varejo Investidor Training",
    description: "Wolf develops market reading, execution, risk and positioning.",
  },
  "/nivel-harpia": {
    title: "Harpy level | Varejo Investidor Training",
    description: "Harpy is the global stage: wealth, protection and an international structure.",
  },
  "/ouro": {
    title: "Gold market | Varejo Investidor",
    description: "How Varejo Investidor frames the gold market inside global market education.",
  },
  "/forex": {
    title: "Forex market | Varejo Investidor",
    description: "Forex inside the Varejo Investidor training and global market reading.",
  },
  "/petroleo": {
    title: "Oil market | Varejo Investidor",
    description: "Oil in the global market context taught by Varejo Investidor.",
  },
  "/cripto": {
    title: "Crypto markets | Varejo Investidor",
    description: "Crypto markets inside the Varejo Investidor education and risk framework.",
  },
  "/acoes": {
    title: "Stocks | Varejo Investidor",
    description: "Stocks and global markets in the Varejo Investidor training.",
  },
  "/relatorio-elite": {
    title: "Elite report | Varejo Investidor",
    description: "History and reading of the Varejo Investidor Elite reports.",
  },
};

const es: Record<keyof typeof pt, SeoCopy> = {
  "/canais-whatsapp": {
    title: "Canales oficiales en WhatsApp | Varejo Investidor",
    description: "Elige tu idioma y conoce los canales Formiga y Lobo de Varejo Investidor en WhatsApp.",
  },
  "/ferramentas": {
    title: "Herramientas para inversores | Varejo Investidor",
    description: "Explora las calculadoras Forex y de interés compuesto, la radiografía de cartera y el calendario económico.",
  },
  "/plataformas": {
    title: "Plataformas de trading | Varejo Investidor",
    description: "Compara MetaTrader 5, cTrader y TradingView y conoce los primeros pasos de cada plataforma.",
  },
  "/": {
    title: "Varejo Investidor | Educación, mercados y patrimonio",
    description: "Ecosistema internacional de educación financiera, formación de inversores, inteligencia de mercado y construcción patrimonial.",
  },
  "/educacao": {
    title: "Formación Varejo Investidor | Educación financiera",
    description: "Formación en 15 niveles, de Hormiga a Harpía: educación financiera, análisis técnico, riesgo y mercados globales.",
  },
  "/sinais": {
    title: "Research Elite | Señales y lectura de mercado",
    description: "Research con señales, contexto de mercado y estructura operativa para Forex, oro, índices y cripto.",
  },
  "/servicos": {
    title: "Servicios | Varejo Investidor",
    description: "Servicios del ecosistema Varejo Investidor, de la formación y el research a Select y Private.",
  },
  "/sobre": {
    title: "Sobre Varejo Investidor",
    description: "Desde 2018, Varejo Investidor une educación, lectura de mercado y visión patrimonial para el inversor minorista.",
  },
  "/select": {
    title: "Varejo Investidor Select",
    description: "Select es la capa operativa del ecosistema Varejo Investidor.",
  },
  "/private": {
    title: "Varejo Investidor Private",
    description: "Private es la capa patrimonial del ecosistema Varejo Investidor.",
  },
  "/partners": {
    title: "Partnership | Varejo Investidor",
    description: "El Partnership es el recorrido de afiliados, líderes y socios estratégicos.",
  },
  "/nivel-formiga": {
    title: "Nivel Hormiga | Formación Varejo Investidor",
    description: "Hormiga es la base: organización financiera, primeros mercados y disciplina.",
  },
  "/nivel-lobo": {
    title: "Nivel Lobo | Formación Varejo Investidor",
    description: "Lobo desarrolla lectura de mercado, operación, riesgo y posicionamiento.",
  },
  "/nivel-harpia": {
    title: "Nivel Harpía | Formación Varejo Investidor",
    description: "Harpía es la etapa de visión global, patrimonio y estructura internacional.",
  },
  "/ouro": {
    title: "Mercado del oro | Varejo Investidor",
    description: "Lectura del mercado del oro en el contexto global de la Varejo Investidor.",
  },
  "/forex": {
    title: "Mercado Forex | Varejo Investidor",
    description: "El mercado Forex dentro de la formación y la lectura de mercados globales.",
  },
  "/petroleo": {
    title: "Mercado del petróleo | Varejo Investidor",
    description: "El petróleo en la lectura de mercados globales de la Varejo Investidor.",
  },
  "/cripto": {
    title: "Criptomonedas | Varejo Investidor",
    description: "Criptomonedas en la formación, el riesgo y la lectura de mercado de la Varejo Investidor.",
  },
  "/acoes": {
    title: "Acciones | Varejo Investidor",
    description: "Acciones y mercados globales en la formación Varejo Investidor.",
  },
  "/relatorio-elite": {
    title: "Informe Elite | Varejo Investidor",
    description: "Historial y lectura de los informes Elite de Varejo Investidor.",
  },
};

const byLocale = { pt, en, es };

export function pageSeoKey(pathname: string) {
  const path = localizedPath(pathname, "pt");
  if (path.startsWith("/relatorio-elite") || path.startsWith("/elite-report") || path.includes("reporte-elite")) return "/relatorio-elite";
  return path;
}

export function pageSeoCopy(pathname: string, locale: string): SeoCopy | null {
  const key = pageSeoKey(pathname);
  if (key === "/sinais" && (locale === "uk" || locale === "ms")) return signalsPublicRolloutSeo[locale];
  const table = locale === "pt" || locale === "es" ? byLocale[locale] : byLocale.en;
  return (table as Record<string, SeoCopy>)[key] ?? null;
}

export function formationCourseJsonLd(locale: string) {
  const copy = pageSeoCopy("/educacao", locale) ?? en["/educacao"];
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: locale === "es" ? "Formación Varejo Investidor" : locale === "pt" ? "Formação Varejo Investidor" : "Varejo Investidor Training",
    description: copy.description,
    provider: {
      "@type": "Organization",
      name: "Varejo Investidor",
      url: "https://www.varejoinvestidor.com",
    },
    inLanguage: locale === "pt" ? "pt-BR" : locale,
    teaches:
      locale === "es"
        ? ["Educación financiera", "Análisis técnico", "Gestión de riesgo", "Mercados globales"]
        : locale === "pt"
          ? ["Educação financeira", "Análise técnica", "Gestão de risco", "Mercados globais"]
          : ["Financial education", "Technical analysis", "Risk management", "Global markets"],
  };
}
