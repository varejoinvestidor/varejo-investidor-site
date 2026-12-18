"use client";

import { wealthUkMsCopy, type WealthUkMsLocale } from "../../src/data/copy/wealthUkMsCopy";
import { NativeWealthFaq } from "../../src/components/NativeWealthFaq";

import { motion } from "framer-motion";
import { AdaptiveEditorialImage } from "../../src/components/AdaptiveEditorialImage";
import Image from "next/image";
import {
  SiteChrome,
  SupportFooter,
  fadeUp,
  trackVarejoClick,
  useSiteLocale,
} from "../../src/components/SiteSections";
import { hePrivateCopy } from "../../src/data/copy/privateCopyHe";
import { jaPrivateCopy } from "../../src/data/copy/privateCopyJa";
import { hiPrivateCopy } from "../../src/data/copy/privateCopyHi";
import { InstitutionBrandGrid } from "../../src/components/institutions/InstitutionBrandGrid";
import { EditorialCardIllustration, type CardIllustration } from "../../src/components/EditorialCardIllustration";
import { PrivateFaq } from "../../src/components/private/PrivateFaq";
import { privateTerms, PRIVATE_MANAGEMENT_FEE, PRIVATE_REFERENCE_RATE, PRIVATE_PERFORMANCE_RATE } from "../../src/private/terms";
import { privateFaqChrome } from "../../src/private/faq/chrome";
import { INSTITUTIONAL_CHARACTER_ART } from "../../src/data/institutionalCharacterArt";
import { isRtlLocale, localeToHtmlLang } from "../../src/i18n/locales";

const PRIVATE_CONTACT_URL =
  "https://wa.me/5519983393147?text=Ol%C3%A1%2C%20quero%20solicitar%20uma%20an%C3%A1lise%20privada%20do%20Varejo%20Investidor%20Private.";
type Tier = {
  name: string;
  range: string;
  management: string;
  performance: string;
  includes: string[];
};

type PrivateCopy = {
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    text: string;
    primary: string;
    secondary: string;
    cards: [string, string][];
  };
  notConsulting: {
    title: string;
    subtitle: string;
    paragraphs: string[];
    cards: [string, string][];
  };
  audience: {
    title: string;
    text: string;
    cards: string[];
  };
  structure: {
    title: string;
    cards: [string, string][];
  };
  flow: {
    title: string;
    steps: [string, string][];
  };
  difference: {
    title: string;
    subtitle: string;
    paragraphs: string[];
    cards: [string, string][];
  };
  institutions: {
    title: string;
    subtitle: string;
    text: string;
    brazil: string;
    global: string;
  };
  pillars: {
    title: string;
    subtitle: string;
    cards: [string, string][];
  };
  cta: {
    eyebrow: string;
    title: string;
    text: string;
    disclaimer: string;
  };
};

type PrivateLabels = {
  wealthManagement: string;
  wealth: string;
  managementFee: string;
  performance: string;
  step: string;
  clientControl: string;
  profile: string;
};

const ptCopy: PrivateCopy = {
  hero: {
    eyebrow: "CAMADA PATRIMONIAL GLOBAL",
    title: "Private Varejo Investidor",
    subtitle: "Não gerimos apenas investimentos. Organizamos patrimônio, estrutura e continuidade.",
    text: "Para clientes que buscam alocação global, leitura de mercado, controle patrimonial e acompanhamento direto sem precisar transferir seus recursos para fora da instituição em que confiam.",
    primary: "Solicitar análise Private",
    secondary: "Conhecer estrutura patrimonial",
    cards: [
      ["Modelo", "Estrutura patrimonial global"],
      ["Foco", "Controle, proteção e continuidade"],
    ],
  },
  notConsulting: {
    title: "Gestão patrimonial global",
    subtitle: "Patrimônio relevante exige visão internacional, organização e continuidade.",
    paragraphs: [
      "O Private Varejo Investidor acompanha o patrimônio do cliente com visão internacional, combinando alocação em dólar, proteção cambial, leitura macroeconômica, diversificação entre classes de ativos e organização estratégica da carteira.",
      "A proposta não é parecer uma página de sinais, consultoria comum ou produto de varejo. O foco está em estrutura, controle, relatórios e acompanhamento patrimonial de longo prazo.",
    ],
    cards: [
      ["Alocação global em dólar", "Organização de exposição internacional e multimoeda."],
      ["Diversificação entre mercados", "Leitura de classes, regiões, moedas e instituições."],
      ["Proteção cambial", "Acompanhamento do impacto de moedas fortes sobre o patrimônio."],
      ["Leitura macroeconômica", "Interpretação de ciclos, juros, inflação e geopolítica."],
      ["Controle de risco", "Monitoramento de concentração, liquidez e vulnerabilidades."],
      ["Visão patrimonial de longo prazo", "Estrutura para preservação, crescimento e continuidade."],
    ],
  },
  audience: {
    title: "Critérios de entrada",
    text: "O Private Varejo Investidor é destinado a clientes com patrimônio relevante, visão de longo prazo e necessidade de uma estrutura mais próxima, estratégica e organizada.",
    cards: [

      "Interesse em alocação global",
      "Necessidade de acompanhamento direto",
      "Busca por relatórios e controle patrimonial",
      "Visão de preservação e crescimento de longo prazo",
    ],
  },
  structure: {
    title: "Estrutura Private",
    cards: [
      ["Atendimento", "Direto e estratégico"],
      ["Relatórios", "Mensais"],
      ["Reuniões", "Periódicas"],
      ["Instituições", "Bancos, corretoras e custodiantes de confiança"],
      ["Foco", "Preservação, crescimento e continuidade patrimonial"],
    ],
  },
  flow: {
    title: "Como o Private funciona",
    steps: [
      ["Diagnóstico patrimonial", "Análise do perfil, patrimônio, objetivos, instituições utilizadas e exposição atual."],
      ["Arquitetura da carteira", "Definição da estratégia de alocação, liquidez, proteção, risco e crescimento."],
      ["Execução com controle do cliente", "A execução respeita a instituição escolhida pelo cliente, mantendo acesso, transparência e controle."],
      ["Acompanhamento contínuo", "Relatórios mensais, reuniões estratégicas e ajustes conforme mercado, cenário global e objetivos do cliente."],
    ],
  },
  difference: {
    title: "Controle do cliente",
    subtitle: "O patrimônio permanece sob controle do cliente.",
    paragraphs: [
      "O patrimônio permanece sob controle do cliente, dentro da instituição financeira escolhida. O Varejo Investidor atua na leitura estratégica, organização da carteira, acompanhamento e orientação de alocação, sem assumir custódia direta dos recursos.",
    ],
    cards: [
      ["Acesso e controle", "O cliente mantém acesso e controle da própria conta."],
      ["Instituições autorizadas", "A alocação pode ser feita em bancos, corretoras ou plataformas autorizadas."],
      ["Acompanhamento contínuo", "Relatórios, reuniões e leitura contínua de mercado."],
      ["Transparência", "A estrutura reduz a barreira de confiança e mantém clareza sobre cada decisão."],
    ],
  },
  institutions: {
    title: "Compatível com as maiores instituições financeiras",
    subtitle: "A estrutura Private respeita a instituição de confiança do cliente.",
    text: "A estrutura Private foi pensada para clientes que já possuem relacionamento com bancos, corretoras, custodiantes ou plataformas internacionais. A estratégia pode ser organizada respeitando a instituição de confiança do cliente.",
    brazil: "Brasil",
    global: "Mundo",
  },
  pillars: {
    title: "Relatórios e acompanhamento",
    subtitle: "O cliente Private recebe uma visão organizada da carteira, da exposição e das decisões patrimoniais ao longo do tempo.",
    cards: [
      ["Relatórios mensais", "Visão consolidada da carteira, evolução e posicionamento."],
      ["Controle de exposição", "Acompanhamento por ativos, moedas, regiões e instituições."],
      ["Controle de risco", "Monitoramento de concentração, liquidez e vulnerabilidades."],
      ["Diversificação global", "Organização de exposição internacional e multimoeda."],
      ["Monitoramento contínuo", "Acompanhamento recorrente da estrutura patrimonial."],
      ["Alocação multimoeda", "Distribuição estratégica entre moedas fortes e ativos globais."],
      ["Proteção patrimonial", "Preservação de capital com foco em ciclos longos."],
      ["Estratégia internacional", "Visão patrimonial além das fronteiras locais."],
    ],
  },
  cta: {
    eyebrow: "PRIVATE",
    title: "Estruture seu patrimônio em nível global",
    text: "Clientes Private precisam de mais do que produtos financeiros. Precisam de uma estrutura clara, acompanhamento direto e visão internacional para proteger, organizar e expandir patrimônio ao longo do tempo.",

    disclaimer: "Conteúdo institucional e educacional. Não representa recomendação individual, oferta pública ou promessa de rentabilidade.",
  },
};

const enCopy: PrivateCopy = {
  hero: {
    eyebrow: "GLOBAL WEALTH LAYER",
    title: "Private Varejo Investidor",
    subtitle: "We do not only manage investments. We organize wealth, structure, and continuity.",
    text: "For clients seeking global allocation, market reading, wealth control, and direct monitoring without needing to transfer resources away from the institution they trust.",
    primary: "Request Private analysis",
    secondary: "Explore the wealth structure",
    cards: [
      ["Model", "Global wealth structure"],
      ["Focus", "Control, protection, and continuity"],
    ],
  },
  notConsulting: {
    title: "Global wealth management",
    subtitle: "Relevant wealth requires international vision, organization, and continuity.",
    paragraphs: [
      "Private Varejo Investidor monitors the client's wealth with an international view, combining dollar allocation, currency protection, macroeconomic reading, diversification across asset classes, and strategic portfolio organization.",
      "This is not positioned as a signals page, common consulting service, or retail product. The focus is structure, control, reporting, and long-term wealth monitoring.",
    ],
    cards: [
      ["Global dollar allocation", "Organization of international and multi-currency exposure."],
      ["Diversification across markets", "Reading of asset classes, regions, currencies, and institutions."],
      ["Currency protection", "Monitoring the impact of strong currencies on wealth."],
      ["Macroeconomic reading", "Interpretation of cycles, rates, inflation, and geopolitics."],
      ["Risk control", "Monitoring concentration, liquidity, and vulnerabilities."],
      ["Long-term wealth vision", "Structure for preservation, growth, and continuity."],
    ],
  },
  audience: {
    title: "Entry criteria",
    text: "Private Varejo Investidor is designed for clients with relevant wealth, a long-term view, and the need for a closer, strategic, and organized structure.",
    cards: [

      "Interest in global allocation",
      "Need for direct monitoring",
      "Search for reports and wealth control",
      "Long-term preservation and growth vision",
    ],
  },
  structure: {
    title: "Private structure",
    cards: [
      ["Service", "Direct and strategic"],
      ["Reports", "Monthly"],
      ["Meetings", "Periodic"],
      ["Institutions", "Trusted banks, brokers, and custodians"],
      ["Focus", "Preservation, growth, and wealth continuity"],
    ],
  },
  flow: {
    title: "How Private works",
    steps: [
      ["Wealth diagnosis", "Analysis of profile, wealth, objectives, institutions used, and current exposure."],
      ["Portfolio architecture", "Definition of allocation, liquidity, protection, risk, and growth strategy."],
      ["Execution with client control", "Execution respects the institution chosen by the client, preserving access, transparency, and control."],
      ["Continuous monitoring", "Monthly reports, strategic meetings, and adjustments according to markets, global scenario, and client objectives."],
    ],
  },
  difference: {
    title: "Client control",
    subtitle: "The wealth remains under the client's control.",
    paragraphs: [
      "The wealth remains under the client's control, inside the chosen financial institution. Varejo Investidor works on strategic reading, portfolio organization, monitoring, and allocation guidance without taking direct custody of the resources.",
    ],
    cards: [
      ["Access and control", "The client keeps access and control of their own account."],
      ["Authorized institutions", "Allocation can be made through banks, brokers, or authorized platforms."],
      ["Continuous monitoring", "Reports, meetings, and continuous market reading."],
      ["Transparency", "The structure lowers the trust barrier and keeps clarity around each decision."],
    ],
  },
  institutions: {
    title: "Compatible with major financial institutions",
    subtitle: "The Private structure respects the client's trusted institution.",
    text: "The Private structure was designed for clients who already have relationships with banks, brokers, custodians, or international platforms. The strategy can be organized while respecting the client's trusted institution.",
    brazil: "Brazil",
    global: "Global",
  },
  pillars: {
    title: "Reports and monitoring",
    subtitle: "The Private client receives an organized view of the portfolio, exposure, and wealth decisions over time.",
    cards: [
      ["Monthly reports", "Consolidated view of portfolio, evolution, and positioning."],
      ["Exposure control", "Monitoring by assets, currencies, regions, and institutions."],
      ["Risk control", "Monitoring of concentration, liquidity, and vulnerabilities."],
      ["Global diversification", "Organization of international and multi-currency exposure."],
      ["Continuous monitoring", "Recurring oversight of the wealth structure."],
      ["Multi-currency allocation", "Strategic distribution across strong currencies and global assets."],
      ["Wealth protection", "Capital preservation focused on long cycles."],
      ["International strategy", "Wealth vision beyond local borders."],
    ],
  },
  cta: {
    eyebrow: "PRIVATE",
    title: "Structure your wealth at a global level",
    text: "Private clients need more than financial products. They need a clear structure, direct monitoring, and international vision to protect, organize, and expand wealth over time.",

    disclaimer: "Institutional and educational content. It does not represent individual recommendation, public offering, or promise of returns.",
  },
};

const copyByLocale: Record<string, PrivateCopy> = {
  pt: ptCopy,
  en: enCopy,
  ja: jaPrivateCopy as PrivateCopy,
  hi: hiPrivateCopy as PrivateCopy,
  he: hePrivateCopy as PrivateCopy,
  es: {
    ...enCopy,
    hero: {
      ...enCopy.hero,
      eyebrow: "CAPA PATRIMONIAL GLOBAL",
      title: "Private Varejo Investidor",
      subtitle: "No gestionamos solo inversiones. Organizamos patrimonio, estructura y continuidad.",
      text: "Para clientes que buscan asignación global, lectura de mercado, control patrimonial y seguimiento directo sin transferir recursos fuera de la institución en la que confían.",
      primary: "Solicitar análisis Private",
      secondary: "Conocer la estructura patrimonial",
      cards: [
        ["Modelo", "Estructura patrimonial global"],
        ["Foco", "Control, protección y continuidad"],
      ],
    },
    notConsulting: {
      title: "Gestión patrimonial global",
      subtitle: "El patrimonio relevante exige visión internacional, organización y continuidad.",
      paragraphs: [
        "Private Varejo Investidor acompaña el patrimonio del cliente con visión internacional, combinando asignación en dólar, protección cambiaria, lectura macroeconómica, diversificación entre clases de activos y organización estratégica de la cartera.",
        "No se posiciona como una página de señales, una consultoría común o un producto minorista. El foco está en estructura, control, reportes y seguimiento patrimonial de largo plazo.",
      ],
      cards: [
        ["Asignación global en dólar", "Organización de exposición internacional y multimoneda."],
        ["Diversificación entre mercados", "Lectura de clases de activos, regiones, monedas e instituciones."],
        ["Protección cambiaria", "Seguimiento del impacto de monedas fuertes sobre el patrimonio."],
        ["Lectura macroeconómica", "Interpretación de ciclos, tasas, inflación y geopolítica."],
        ["Control de riesgo", "Monitoreo de concentración, liquidez y vulnerabilidades."],
        ["Visión patrimonial de largo plazo", "Estructura para preservación, crecimiento y continuidad."],
      ],
    },
    audience: {
      title: "Criterios de entrada",
      text: "Private Varejo Investidor está destinado a clientes con patrimonio relevante, visión de largo plazo y necesidad de una estructura más cercana, estratégica y organizada.",
      cards: [

        "Interés en asignación global",
        "Necesidad de seguimiento directo",
        "Búsqueda de reportes y control patrimonial",
        "Visión de preservación y crecimiento de largo plazo",
      ],
    },
    structure: {
      title: "Estructura Private",
      cards: [
        ["Atención", "Directa y estratégica"],
        ["Reportes", "Mensuales"],
        ["Reuniones", "Periódicas"],
        ["Instituciones", "Bancos, corredoras y custodios de confianza"],
        ["Foco", "Preservación, crecimiento y continuidad patrimonial"],
      ],
    },
    flow: {
      title: "Cómo funciona Private",
      steps: [
        ["Diagnóstico patrimonial", "Análisis del perfil, patrimonio, objetivos, instituciones utilizadas y exposición actual."],
        ["Arquitectura de cartera", "Definición de estrategia de asignación, liquidez, protección, riesgo y crecimiento."],
        ["Ejecución con control del cliente", "La ejecución respeta la institución elegida por el cliente, manteniendo acceso, transparencia y control."],
        ["Seguimiento continuo", "Reportes mensuales, reuniones estratégicas y ajustes según mercado, escenario global y objetivos del cliente."],
      ],
    },
    difference: {
      title: "Control del cliente",
      subtitle: "El patrimonio permanece bajo control del cliente.",
      paragraphs: [
        "El patrimonio permanece bajo control del cliente, dentro de la institución financiera elegida. Varejo Investidor actúa en lectura estratégica, organización de cartera, seguimiento y orientación de asignación, sin asumir custodia directa de los recursos.",
      ],
      cards: [
        ["Acceso y control", "El cliente mantiene acceso y control de su propia cuenta."],
        ["Instituciones autorizadas", "La asignación puede realizarse en bancos, corredoras o plataformas autorizadas."],
        ["Seguimiento continuo", "Reportes, reuniones y lectura continua de mercado."],
        ["Transparencia", "La estructura reduce la barrera de confianza y mantiene claridad sobre cada decisión."],
      ],
    },
    institutions: {
      title: "Compatible con las mayores instituciones financieras",
      subtitle: "La estructura Private respeta la institución de confianza del cliente.",
      text: "La estructura Private fue pensada para clientes que ya tienen relación con bancos, corredoras, custodios o plataformas internacionales. La estrategia puede organizarse respetando la institución de confianza del cliente.",
      brazil: "Brasil",
      global: "Mundo",
    },
    pillars: {
      title: "Reportes y seguimiento",
      subtitle: "El cliente Private recibe una visión organizada de la cartera, la exposición y las decisiones patrimoniales a lo largo del tiempo.",
      cards: [
        ["Reportes mensuales", "Visión consolidada de cartera, evolución y posicionamiento."],
        ["Control de exposición", "Seguimiento por activos, monedas, regiones e instituciones."],
        ["Control de riesgo", "Monitoreo de concentración, liquidez y vulnerabilidades."],
        ["Diversificación global", "Organización de exposición internacional y multimoneda."],
        ["Monitoreo continuo", "Seguimiento recurrente de la estructura patrimonial."],
        ["Asignación multimoneda", "Distribución estratégica entre monedas fuertes y activos globales."],
        ["Protección patrimonial", "Preservación de capital con foco en ciclos largos."],
        ["Estrategia internacional", "Visión patrimonial más allá de las fronteras locales."],
      ],
    },
    cta: {
      eyebrow: "PRIVATE",
      title: "Estructure su patrimonio a nivel global",
      text: "Los clientes Private necesitan más que productos financieros. Necesitan una estructura clara, seguimiento directo y visión internacional para proteger, organizar y expandir patrimonio a lo largo del tiempo.",

      disclaimer: "Contenido institucional y educativo. No representa recomendación individual, oferta pública ni promesa de rentabilidad.",
    },
  },
};

const privateLocales = [
  "fr",
  "de",
  "it",
  "ar",
  "fa",
  "hi",
  "ur",
  "bn",
  "tr",
  "ru",
  "id",
  "vi",
  "th",
  "tl",
  "zh",
  "ja",
  "ko",
  "pl",
];

for (const locale of privateLocales) {
  copyByLocale[locale] = copyByLocale[locale] ?? enCopy;
}

const labelsByLocale: Record<string, PrivateLabels> = {
  pt: {
    wealthManagement: "Gestão patrimonial",
    wealth: "Patrimônio",
    managementFee: "Gestão",
    performance: "Performance",
    step: "Passo",
    clientControl: "Controle do cliente",
    profile: "Perfil",
  },
  en: {
    wealthManagement: "Wealth management",
    wealth: "Wealth",
    managementFee: "Management",
    performance: "Performance",
    step: "Step",
    clientControl: "Client control",
    profile: "Profile",
  },
  he: {
    wealthManagement: "ניהול הון",
    wealth: "הון",
    managementFee: "ניהול",
    performance: "ביצועים",
    step: "שלב",
    clientControl: "שליטת הלקוח",
    profile: "פרופיל",
  },
  es: {
    wealthManagement: "Gestión patrimonial",
    wealth: "Patrimonio",
    managementFee: "Gestión",
    performance: "Performance",
    step: "Paso",
    clientControl: "Control del cliente",
    profile: "Perfil",
  },
  ja: {
    wealthManagement: "資産管理",
    wealth: "資産",
    managementFee: "管理",
    performance: "成功報酬",
    step: "ステップ",
    clientControl: "クライアントのコントロール",
    profile: "プロフィール",
  },
};

function usePrivateCopy(locale: string) {
  if (locale === "uk" || locale === "ms") return wealthUkMsCopy.private[locale] as PrivateCopy;
  return copyByLocale[locale] ?? enCopy;
}

function usePrivateLabels(locale: string) {
  if (locale === "uk" || locale === "ms") return wealthUkMsCopy.aux[locale].privateLabels;
  return labelsByLocale[locale] ?? labelsByLocale.en;
}

const allocationCards = ["allocation", "institutions", "strategy", "analysis", "study", "legacy"] as const;
const structureCards = ["strategy", "conversation", "analysis", "study", "institutions", "legacy"] as const;
const flowCards = ["study", "allocation", "institutions", "analysis"] as const;
const profileCards = ["strategy", "allocation", "conversation", "analysis", "legacy"] as const;

function AccentCard({ title, text, art }: { title: string; text: string; art?: CardIllustration }) {
  return (
    <article className="relative overflow-hidden border border-gold/[0.18] bg-paper/[0.03] p-6 shadow-fine transition duration-300 hover:-translate-y-1 hover:border-gold/[0.5] hover:shadow-premium">
      {art ? <EditorialCardIllustration name={art} compact /> : <span className="block h-2 w-2 rounded-full bg-gold" />}
      <h3 className="mt-5 font-serif text-2xl leading-[1.05] tracking-[-0.035em] text-paper">{title}</h3>
      <p className="mt-4 text-sm leading-7 text-paper/[0.68]">{text}</p>
    </article>
  );
}

function localPrivateTerms(locale: WealthUkMsLocale, base: ReturnType<typeof privateTerms>): ReturnType<typeof privateTerms> {
  const [title, minimum, brazil, international, or, management, annual, performance, excess, custody] = wealthUkMsCopy.aux[locale].terms;
  const percent = (value: number, digits = 0) => new Intl.NumberFormat(locale === "uk" ? "uk-UA" : "ms-MY", {
    style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(value / 100);
  const summary = brazil + ": " + base.minimums[0][1] + " " + or + " " + international + ": " + base.minimums[1][1];
  return { title, minimum, summary, custody, or, minimumSummary: minimum + ": " + summary,
    minimums: [[brazil, base.minimums[0][1]], [international, base.minimums[1][1]]],
    fees: [
      [management, annual.replace("{n}", percent(PRIVATE_MANAGEMENT_FEE, 2)), ""],
      [performance, percent(PRIVATE_PERFORMANCE_RATE), excess.replace("{n}", percent(PRIVATE_REFERENCE_RATE))],
    ],
  };
}

export default function PrivatePage() {
  const { locale, t, changeLocale } = useSiteLocale();
  const copy = usePrivateCopy(locale);
  const localePack: WealthUkMsLocale | null = locale === "uk" || locale === "ms" ? locale : null;
  const labels = usePrivateLabels(locale);
  const isRtl = isRtlLocale(locale);
  const existingTerms = privateTerms(locale);
  const terms = localePack ? localPrivateTerms(localePack, existingTerms) : existingTerms;
  const minimumCard: [string, string] = [terms.minimum, terms.summary];

  return (
    <main lang={localeToHtmlLang(locale)} dir={isRtl ? "rtl" : "ltr"} className="min-h-screen overflow-hidden bg-ink text-paper">
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />

      <section className="private-hero premium-stage relative overflow-hidden border-b border-gold/[0.14] bg-ink px-5 pb-16 pt-36 md:px-8 md:pb-24 md:pt-44 lg:px-12 xl:px-16">
        <div className="absolute right-[8%] top-24 h-[34rem] w-[34rem] rounded-full bg-gold/[0.07] blur-3xl" />
        <div className="relative mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[1fr_0.72fr] lg:items-center">
          <motion.div initial="hidden" animate="visible" transition={{ staggerChildren: 0.08 }}>
            <motion.p variants={fadeUp} className="text-xs font-black uppercase tracking-[0.34em] text-gold">{copy.hero.eyebrow}</motion.p>
            <motion.h1 variants={fadeUp} className="mt-5 max-w-5xl text-balance font-serif text-[2.8rem] leading-[1.02] tracking-[-0.055em] md:text-[5.6rem]">
              {copy.hero.title}
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-6 max-w-3xl font-serif text-2xl leading-[1.22] tracking-[-0.035em] text-gold md:text-4xl">
              {copy.hero.subtitle}
            </motion.p>
            <motion.p variants={fadeUp} className="mt-6 max-w-2xl text-base leading-8 text-paper/[0.68] md:text-lg">
              {copy.hero.text}
            </motion.p>
            <motion.div variants={fadeUp} className="mt-9">
              <a
                href={localePack ? "#private-local-faq" : PRIVATE_CONTACT_URL}
                target={localePack ? undefined : "_blank"}
                rel={localePack ? undefined : "noopener noreferrer"}
                onClick={() => trackVarejoClick("private_analysis_click", { locale })}
                className="premium-button-gold inline-flex w-full items-center justify-center border border-gold bg-gold px-7 py-4 text-center text-xs font-black uppercase tracking-[0.18em] text-ink transition hover:-translate-y-0.5 sm:w-auto"
              >
                {copy.hero.primary}
              </a>
            </motion.div>
          </motion.div>

          <div className="mx-auto w-full min-w-0 max-w-[500px]">
            <Image
              {...INSTITUTIONAL_CHARACTER_ART.privateFamily}
              alt="Varejo Investidor Private"
              priority
              sizes="(min-width: 1024px) 500px, (min-width: 640px) 480px, 90vw"
              className="block h-auto max-h-[620px] w-full object-contain"
            />
          </div>

          <motion.div initial="hidden" animate="visible" variants={fadeUp} className="grid min-w-0 gap-4 md:grid-cols-3 lg:col-span-2">
            <article className="min-w-0 border border-gold/[0.24] bg-paper/[0.045] p-5 shadow-fine xl:p-6" data-private-hero-minimum>
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-paper/[0.68]">{terms.minimum}</h2>
              <div className="mt-4 space-y-2.5">
                {terms.minimums.map(([label, value], index) => (
                  <div key={label}>
                    {index !== 0 ? (
                      <div className="mb-2.5 flex items-center gap-2.5 text-[11px] font-semibold text-paper/[0.66]">
                        <span aria-hidden="true" className="h-px flex-1 bg-gold/[0.25]" />
                        <span>{terms.or}</span>
                        <span aria-hidden="true" className="h-px flex-1 bg-gold/[0.25]" />
                      </div>
                    ) : null}
                    <dl className="grid min-w-0 items-baseline gap-1 rounded-md border border-gold/[0.16] bg-gold/[0.055] px-3 py-2.5 min-[1180px]:grid-cols-[minmax(0,1fr)_auto] min-[1180px]:gap-2">
                      <dt className="min-w-0 break-words text-xs font-semibold leading-snug text-paper/[0.77]">{label}</dt>
                      <dd className="font-serif text-[clamp(1.125rem,1.7vw,1.55rem)] font-bold leading-none tracking-[-0.035em] text-gold [font-variant-numeric:tabular-nums]">
                        <bdi dir="ltr" className="whitespace-nowrap">{value}</bdi>
                      </dd>
                    </dl>
                  </div>
                ))}
              </div>
            </article>
            {copy.hero.cards.map(([label, value]) => (
              <article key={label} className="min-w-0 border border-gold/[0.24] bg-paper/[0.045] p-5 shadow-fine xl:p-6">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-paper/[0.68]">{label}</h2>
                <p className="mt-4 break-words font-serif text-[clamp(1.4rem,2.1vw,1.875rem)] leading-tight tracking-[-0.04em] text-gold">{value}</p>
              </article>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="border-b border-gold/[0.12] bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.34em] text-gold">{labels.wealthManagement}</p>
            <h2 className="mt-5 font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.notConsulting.title}</h2>
            <p className="mt-5 font-serif text-2xl leading-[1.16] tracking-[-0.035em] text-gold">{copy.notConsulting.subtitle}</p>
          </div>
          <div className="grid gap-5 text-base leading-8 text-paper/[0.68] md:text-lg">
            {copy.notConsulting.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-3">
            {copy.notConsulting.cards.map(([title, text], index) => (
              <AccentCard key={title} title={title} text={text} art={allocationCards[index]} />
            ))}
          </div>
        </motion.div>
      </section>

      <section className="border-b border-gold/[0.12] bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.86fr_1.14fr]">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.34em] text-gold">{labels.clientControl}</p>
            <h2 className="mt-5 font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.difference.title}</h2>
            <p className="mt-5 font-serif text-2xl leading-[1.16] tracking-[-0.035em] text-gold">{copy.difference.subtitle}</p>
            <div className="mt-6 grid gap-4 text-base leading-8 text-paper/[0.68]">
              {copy.difference.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {copy.difference.cards.map(([title, text]) => (
              <AccentCard key={title} title={title} text={text} />
            ))}
          </div>
        </motion.div>
      </section>

      <section className="border-b border-gold/[0.12] bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto max-w-[1280px]">
          <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.34em] text-gold">{labels.clientControl}</p>
              <h2 className="mt-5 font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.institutions.title}</h2>
            </div>
            <div>
              <p className="font-serif text-2xl leading-[1.18] tracking-[-0.035em] text-gold">{copy.institutions.subtitle}</p>
              <p className="mt-5 text-base leading-8 text-paper/[0.68]">{copy.institutions.text}</p>
            </div>
          </div>

          <EditorialCardIllustration name="institutions" />
          <div className="mt-8"><InstitutionBrandGrid locale={locale} /></div>
          <p className="mt-8 max-w-4xl text-xs leading-6 text-paper/[0.48]">{localePack === "uk" ? "Наведені установи — приклади фінансових платформ, які можуть входити до структури капіталу залежно від доступності, критеріїв участі та відповідних умов. Їхня згадка не означає комерційного партнерства, представництва чи схвалення." : localePack === "ms" ? "Institusi yang dipaparkan ialah contoh platform kewangan yang boleh menjadi sebahagian daripada struktur kekayaan, tertakluk pada ketersediaan, kelayakan dan syarat yang berkenaan. Paparan tidak semestinya bermaksud perkongsian komersial, perwakilan atau sokongan rasmi." : privateFaqChrome(locale).institutionNote}</p>
          <p className="mt-2 max-w-4xl text-xs leading-6 text-paper/[0.62]"><a className="underline underline-offset-2" href="https://www.ubs.com/global/en/media/display-page-ndp/en-20240531-pbm.html" target="_blank" rel="noopener noreferrer">{localePack ? wealthUkMsCopy.aux[localePack].creditSuisse : locale === "pt" ? "Credit Suisse: marca histórica, incorporada ao UBS em 2024." : locale === "es" ? "Credit Suisse: marca histórica, integrada en UBS en 2024." : "Credit Suisse is a legacy brand; Credit Suisse AG merged into UBS AG in 2024."}</a></p>
        </motion.div>
      </section>

      <section className="bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto max-w-[1280px]">
          <h2 className="font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.flow.title}</h2>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-10">
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
            {copy.flow.steps.map(([title, text], index) => (
              <article key={title} className="relative min-w-0 border border-gold/[0.2] bg-paper/[0.04] p-6 shadow-fine">
                <div className="absolute inset-x-0 top-0 h-1 bg-gold/[0.7]" />
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-gold">{labels.step} {index + 1}</p>
                <EditorialCardIllustration name={flowCards[index] ?? "analysis"} compact />
                <h3 className="mt-5 break-words font-serif text-2xl leading-tight [overflow-wrap:anywhere]">{title}</h3>
                <p className="mt-4 text-sm leading-7 text-paper/[0.64]">{text}</p>
              </article>
            ))}
          </div>
          <div className="mx-auto w-full min-w-0 max-w-[480px]">
            <AdaptiveEditorialImage
              {...INSTITUTIONAL_CHARACTER_ART.research}
              alt={copy.flow.title}
              sizes="(min-width: 1024px) 480px, (min-width: 640px) 440px, 90vw"
              className="block h-auto max-h-[600px] w-full object-contain"
            />
          </div>
          </div>
        </motion.div>
      </section>

      <section className="border-y border-gold/[0.12] bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto max-w-[1280px]">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div>
          <h2 className="max-w-4xl font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.pillars.title}</h2>
          <p className="mt-5 max-w-3xl text-base leading-8 text-paper/[0.68] md:text-lg">{copy.pillars.subtitle}</p>
            </div>
            <div className="character-plate min-w-0">
              <AdaptiveEditorialImage {...INSTITUTIONAL_CHARACTER_ART.privatePlanning} alt={copy.pillars.title} sizes="(min-width: 1024px) 500px, 90vw" className="mx-auto h-auto w-auto max-w-full object-contain" />
            </div>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {copy.pillars.cards.map(([title, text]) => (
              <AccentCard key={title} title={title} text={text} />
            ))}
          </div>
        </motion.div>
      </section>

      <section className="bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto max-w-[1280px]">
          <h2 className="font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.structure.title}</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[minimumCard, ...copy.structure.cards].map(([title, text], index) => (
              <AccentCard key={title} title={title} text={text} art={structureCards[index]} />
            ))}
          </div>
        </motion.div>
      </section>

      <section className="border-y border-gold/[0.12] bg-ink px-5 py-16 md:px-8 md:py-20 lg:px-12 xl:px-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto max-w-[1280px]">
          <h2 className="font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.audience.title}</h2>
          <p className="mt-5 max-w-3xl text-base leading-8 text-paper/[0.68] md:text-lg">{copy.audience.text}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[terms.minimumSummary, ...copy.audience.cards].map((item, index) => (
              <article key={item} className="border border-gold/[0.16] bg-paper/[0.035] p-5 shadow-fine transition hover:-translate-y-1 hover:border-gold/[0.45]">
                <EditorialCardIllustration name={profileCards[index] ?? "legacy"} compact />
                <p className="mt-5 font-serif text-2xl leading-[1.08] tracking-[-0.035em]">{item}</p>
              </article>
            ))}
          </div>
        </motion.div>
      </section>

      <section aria-labelledby="private-costs-title" className="border-b border-gold/[0.12] bg-ink px-5 py-12 md:px-8 md:py-16 lg:px-12 xl:px-16">
        <div className="mx-auto max-w-[1280px] border border-gold/[0.28] bg-paper/[0.045] p-5 shadow-fine sm:p-8">
          <div className="grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_minmax(190px,24%)] md:gap-8">
            <div className="min-w-0">
              <h2 id="private-costs-title" className="font-serif text-3xl leading-tight tracking-tight text-paper sm:text-4xl">{terms.title}</h2>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-paper/[0.8] md:text-base">{terms.custody}</p>
            </div>
            <Image
              src="/banners/artes/private-custos-harpia-v1.webp"
              alt=""
              width={560}
              height={374}
              unoptimized
              className="h-auto w-full max-w-[180px] justify-self-center object-contain md:max-w-[248px] md:justify-self-end"
            />
          </div>
          <dl className="mt-6 grid grid-cols-1 gap-px border border-gold/[0.16] bg-gold/[0.16] sm:grid-cols-2 xl:grid-cols-4">
            {[...terms.minimums, ...terms.fees].map(([label, value, note]) => (
              <div key={label} className="min-w-0 bg-ink p-5">
                <dt className="text-xs font-bold text-gold">{label}</dt>
                <dd className="mt-3 font-serif text-[clamp(1.35rem,3vw,2rem)] leading-tight text-paper"><bdi>{value}</bdi></dd>
                {note && <dd className="mt-2 text-sm leading-6 text-paper/[0.8]">{note}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </section>

      {localePack ? <NativeWealthFaq locale={localePack} product="private" /> : <PrivateFaq locale={locale} contactUrl={PRIVATE_CONTACT_URL} />}

      <section className="relative overflow-hidden bg-ink px-5 py-16 text-center md:px-8 md:py-24 lg:px-12 xl:px-16">
        <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/[0.1] blur-3xl" />
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="relative mx-auto max-w-4xl">
          <p className="text-xs font-black uppercase tracking-[0.34em] text-gold">{copy.cta.eyebrow}</p>
          <h2 className="mt-5 font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{copy.cta.title}</h2>
          <EditorialCardIllustration name="legacy" />
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-paper/[0.7] md:text-lg">{copy.cta.text}</p>
          <p className="mx-auto mt-6 w-fit border border-gold/[0.3] bg-paper/[0.04] px-5 py-3 text-xs font-black uppercase tracking-[0.18em] text-gold">
            {terms.minimumSummary}
          </p>
          <div className="mt-9 flex justify-center">
            <a
              href={localePack ? "#private-local-faq" : PRIVATE_CONTACT_URL}
              target={localePack ? undefined : "_blank"}
              rel={localePack ? undefined : "noopener noreferrer"}
              onClick={() => trackVarejoClick("private_final_analysis_click", { locale })}
              className="premium-button-gold inline-flex w-full max-w-md items-center justify-center border border-gold bg-gold px-7 py-4 text-center text-xs font-black uppercase tracking-[0.18em] text-ink transition hover:-translate-y-0.5 sm:w-auto"
            >
              {copy.hero.primary}
            </a>
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-xs leading-6 text-paper/[0.48]">{copy.cta.disclaimer}</p>
        </motion.div>
      </section>

      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </main>
  );
}
