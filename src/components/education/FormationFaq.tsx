import { formationWebsiteRollout } from "../../data/formationWebsiteRollout";
import Image from "next/image";
import { FaqEditorialHeading } from "../FaqEditorialArt";

type FaqTrack = {
  id: "formiga" | "lobo" | "harpia";
  name: string;
  subtitle: string;
  levels: readonly (readonly [code: string, title: string, objective: string, progress: number])[];
};

type FaqLanguage = "pt" | "en" | "es" | "uk" | "ms";
type Question = { q: string; a: string; link?: { title: string; href: string } };

const copy = {
  uk: formationWebsiteRollout.uk.faq,
  ms: formationWebsiteRollout.ms.faq,
  pt: {
    title: "Perguntas frequentes",
    intro: "Escolha uma trilha para consultar os temas e objetivos de cada nível, ou abra as dúvidas gerais para entender por onde começar.",
    overview: "Como funciona a Formação",
    curriculum: "O que se estuda em cada nível?",
    questions: [
      { q: "Por onde começo se ainda estou organizando minha vida financeira?", a: "Comece pela trilha Formiga. F1 aborda renda, contas, dívidas e construção do primeiro capital; depois, a grade avança para planejamento, primeiros mercados e proteção de capital." },
      { q: "Qual é a ordem recomendada?", a: "A grade foi organizada na sequência Formiga → Lobo → Harpia. Formiga constrói a base financeira; Lobo aprofunda análise, decisão e gestão de carteira; Harpia amplia a visão para proteção, sucessão e patrimônio internacional." },
      { q: "Já invisto. Como encontro o conteúdo certo para mim?", a: "Compare o objetivo de cada nível com o que você já domina. Por exemplo, quem já conhece os mercados, mas quer entender como ativos reagem juntos, pode consultar L3 para estudar ciclos, correlações e liquidez, sem perder de vista os fundamentos de risco.", link: { title: "Ver a grade completa", href: "#grade" } },
      { q: "Qual a diferença entre gestão de carteira no Lobo e proteção patrimonial na Harpia?", a: "L4 aborda risco, proteção, alocação e posicionamento na carteira. H2 amplia a discussão para preservação de capital, diversificação e alocação estratégica dentro de uma estrutura patrimonial." },
      { q: "Elite, Select e Private são níveis depois da Harpia?", a: "Não. A formação termina em Harpia. Elite, Select e Private são soluções do ecossistema, com escopos diferentes da trilha educacional.", link: { title: "Conhecer os próximos passos", href: "#education-next-steps-title" } },
      { q: "A Formação recomenda operações ou promete resultados?", a: "Não. O objetivo é desenvolver conhecimento e método para interpretar decisões, riscos e alternativas. Conteúdo educacional não substitui análise individual nem garante desempenho." },
    ] satisfies Question[],
  },
  en: {
    title: "Frequently asked questions",
    intro: "Choose a track to see the topics and objectives for each level, or open the general questions to find a starting point.",
    overview: "How the program works",
    curriculum: "What do I study at each level?",
    questions: [
      { q: "Where should I begin if I’m still organizing my finances?", a: "Start with Formiga. F1 covers income, bills, debt and building initial capital; the curriculum then moves to planning, first markets and capital protection." },
      { q: "What is the recommended order?", a: "The curriculum progresses from Formiga to Lobo to Harpia. Formiga builds a financial foundation; Lobo goes deeper into analysis, decision-making and portfolio management; Harpia covers protection, succession and international wealth." },
      { q: "I already invest. How do I find the right material?", a: "Compare each level’s objective with what you already know. For example, if you know the markets but want to study how assets move together, look at L3 for cycles, correlations and liquidity, while keeping risk fundamentals in view.", link: { title: "See the full curriculum", href: "#grade" } },
      { q: "How does Lobo portfolio management differ from Harpia wealth protection?", a: "L4 covers portfolio risk, protection, allocation and positioning. H2 expands the discussion to capital preservation, diversification and strategic allocation within a wealth structure." },
      { q: "Are Elite, Select and Private levels after Harpia?", a: "No. The program ends with Harpia. Elite, Select and Private are separate offerings with scopes outside the education track.", link: { title: "See the next steps", href: "#education-next-steps-title" } },
      { q: "Does the program recommend trades or promise results?", a: "No. It develops the knowledge and methods to interpret decisions, risks and alternatives. Educational content does not replace an individual assessment or guarantee performance." },
    ] satisfies Question[],
  },
  es: {
    title: "Preguntas frecuentes",
    intro: "Elige un itinerario para consultar los temas y objetivos de cada nivel, o abre las preguntas generales para saber por dónde empezar.",
    overview: "Cómo funciona la formación",
    curriculum: "¿Qué se estudia en cada nivel?",
    questions: [
      { q: "¿Por dónde empiezo si todavía estoy organizando mis finanzas?", a: "Empieza por Formiga. F1 aborda ingresos, cuentas, deudas y construcción de capital inicial; después se estudian la planificación, los primeros mercados y la protección del capital." },
      { q: "¿Cuál es el orden recomendado?", a: "El programa avanza de Formiga a Lobo y luego a Harpia. Formiga construye la base financiera; Lobo profundiza en análisis, decisiones y gestión de cartera; Harpia aborda protección, sucesión y patrimonio internacional." },
      { q: "Ya invierto. ¿Cómo encuentro el contenido adecuado?", a: "Compara el objetivo de cada nivel con lo que ya dominas. Por ejemplo, si conoces los mercados pero quieres estudiar cómo se mueven los activos entre sí, consulta L3 para ver ciclos, correlaciones y liquidez, sin perder de vista los fundamentos del riesgo.", link: { title: "Ver el programa completo", href: "#grade" } },
      { q: "¿En qué se distinguen la gestión de cartera de Lobo y la protección patrimonial de Harpia?", a: "L4 aborda riesgo, protección, asignación y posicionamiento de la cartera. H2 amplía el análisis hacia la preservación del capital, la diversificación y la asignación estratégica dentro de una estructura patrimonial." },
      { q: "¿Elite, Select y Private son niveles posteriores a Harpia?", a: "No. La formación termina en Harpia. Elite, Select y Private son soluciones del ecosistema con alcances diferentes del itinerario educativo.", link: { title: "Consultar los próximos pasos", href: "#education-next-steps-title" } },
      { q: "¿La formación recomienda operaciones o promete resultados?", a: "No. Desarrolla el conocimiento y el método para interpretar decisiones, riesgos y alternativas. El contenido educativo no sustituye un análisis individual ni garantiza resultados." },
    ] satisfies Question[],
  },
} as const;

export function formationFaqLanguage(locale: string): FaqLanguage {
  return locale === "pt" || locale === "es" || locale === "uk" || locale === "ms" ? locale : "en";
}

export function formationFaqTitle(locale: string) {
  return copy[formationFaqLanguage(locale)].title;
}

const trackArt = {
  formiga: "/banners/faq/formiga.webp",
  lobo: "/banners/faq/lobo.webp",
  harpia: "/banners/cards/strategy.webp",
} as const;

const summaryClass = "min-h-11 cursor-pointer rounded-sm px-4 py-3 font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold [overflow-wrap:anywhere]";

export function FormationFaq({ locale, tracks }: { locale: string; tracks: readonly FaqTrack[] }) {
  const lang = formationFaqLanguage(locale);
  const labels = copy[lang];

  return (
    <section id="formacao-faq" aria-labelledby="formacao-faq-title" className="mx-auto mb-12 mt-14 max-w-7xl scroll-mt-24 border border-gold/[0.22] bg-paper p-4 text-ink shadow-fine sm:p-7">
      <FaqEditorialHeading art="trio">
        <h2 id="formacao-faq-title" className="font-serif text-3xl leading-tight text-ink md:text-5xl" lang={lang}>{labels.title}</h2>
        <p className="mt-3 max-w-prose text-sm leading-7 text-ink/[0.68] md:text-base" lang={lang}>{labels.intro}</p>
      </FaqEditorialHeading>

      <div className="mt-7" lang={lang} dir="ltr">
        <h3 className="mb-3 font-serif text-xl text-ink">{labels.overview}</h3>
        <div className="grid gap-2">
          {labels.questions.map((item: Question) => (
            <details key={item.q} className="border border-ink/[0.12] bg-paper">
              <summary className={summaryClass}>{item.q}</summary>
              <div className="px-4 pb-4 text-sm leading-7 text-ink/[0.72]">
                <p>{item.a}</p>
                {item.link ? <a className="mt-2 inline-block font-semibold text-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" href={item.link.href}>{item.link.title}</a> : null}
              </div>
            </details>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="mb-3 font-serif text-xl text-ink" lang={lang}>{labels.curriculum}</h3>
        <div className="grid items-start gap-3 lg:grid-cols-3">
          {tracks.map((track) => (
            <details className="min-w-0 border border-ink/[0.12] bg-paper" key={track.id} data-formation-faq-track={track.id}>
              <summary className={summaryClass}>
                <span className="ms-1 align-middle">{track.name}</span>
                <Image src={trackArt[track.id]} alt="" width={90} height={60} loading="lazy" unoptimized className="ms-auto mt-2 block h-12 w-[4.5rem] object-contain sm:inline-block sm:align-middle" />
              </summary>
              <p className="mx-4 mb-3 text-sm leading-6 text-ink/[0.72]">{track.subtitle}</p>
              <div className="divide-y divide-ink/[0.12] border-t border-ink/[0.12]">
                {track.levels.map(([code, title, objective]) => (
                  <details key={code} data-formation-faq-level={code}>
                    <summary className={summaryClass}><span className="me-2 font-mono text-sm">{code}</span>{title}</summary>
                    <p className="px-4 pb-4 text-sm leading-7 text-ink/[0.72]">{objective}</p>
                  </details>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
