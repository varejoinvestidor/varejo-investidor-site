"use client";

import { motion } from "framer-motion";
import { AdaptiveEditorialImage } from "./AdaptiveEditorialImage";
import { FinanceCardMark, type FinanceMark } from "./FinanceCardVisual";
import Image from "next/image";
import type { Locale } from "../i18n";
import type { InstitutionalMarketPage } from "../data/institutionalMarketPages/types";
import { PartnerBrokerMarketCard } from "./PartnerBrokerMarketCard";
import { fadeUp } from "./SiteSections";
import { localizedPath } from "../i18n/routing";
import { getPublisherHubPath } from "../publisher/public/paths";
import { getMarketLabel, type MarketSlug } from "../data/marketContent";
import { InstitutionalSectionArchitecture3D } from "./markets/InstitutionalSectionArchitecture3D";
import { sectionPhase } from "./markets/institutionalSectionPhase";
import type { CommodityReadingContent } from "../data/commodityReadingCases";

type MarketUiCopy = {
  brokerSection: string;
  researchEyebrow: string;
  researchTitle: string;
  researchText: string;
  researchCta: string;
  educationCta: string;
  relatedMarkets: string;
};

const uiPt: MarketUiCopy = {
  brokerSection: "Abertura de conta",
  researchEyebrow: "Research Varejo Investidor",
  researchTitle: "Continue com análises, formação e cenários globais",
  researchText: "Aprofunde leitura de mercado, educação financeira, geopolítica e gestão de risco com o ecossistema Varejo Investidor.",
  researchCta: "Acessar Research",
  educationCta: "Ver Formação",
  relatedMarkets: "Outros mercados",
};

const uiEn: MarketUiCopy = {
  brokerSection: "Account opening",
  researchEyebrow: "Varejo Investidor Research",
  researchTitle: "Continue with analysis, formation and global scenarios",
  researchText: "Deepen market reading, financial education, geopolitics and risk management across the Varejo Investidor ecosystem.",
  researchCta: "Access Research",
  educationCta: "View Formation",
  relatedMarkets: "Other markets",
};

const uiEs: MarketUiCopy = {
  brokerSection: "Apertura de cuenta",
  researchEyebrow: "Research Varejo Investidor",
  researchTitle: "Sigue con análisis, formación y escenarios globales",
  researchText: "Profundiza lectura de mercado, educación financiera y gestión del riesgo.",
  researchCta: "Acceder a Research",
  educationCta: "Ver Formación",
  relatedMarkets: "Otros mercados",
};

function marketUi(locale: Locale): MarketUiCopy {
  if (locale === "pt") return uiPt;
  if (locale === "es") return uiEs;
  return uiEn;
}

function relatedMarketSlugs(locale: Locale, current: MarketSlug): MarketSlug[] {
  const base: MarketSlug[] = ["forex", "acoes", "etfs", "ouro", "petroleo", "cripto", "commodities"];
  if (locale === "pt") base.push("fundos-imobiliarios");
  return base.filter((s) => s !== current);
}

const editorialMarketArt = {
  cripto: { src: "/mercados/editorial/cripto-v1.webp", alt: ["Formiga estuda blocos conectados de uma rede blockchain", "Formiga examines connected blocks in a blockchain network", "Formiga estudia bloques conectados de una red blockchain"] },
  forex: { src: "/mercados/editorial/forex-v1.webp", alt: ["Lobo analisa rotas de câmbio num globo", "Lobo studies currency routes on a globe", "Lobo analiza rutas cambiarias en un globo"] },
  acoes: { src: "/mercados/editorial/acoes-v1.webp", alt: ["Harpia observa empresas, uma bolsa de valores e um gráfico", "Harpia observes companies, a stock exchange and a chart", "Harpia observa empresas, una bolsa y un gráfico"] },
  commodities: { src: "/mercados/editorial/commodities-v1.webp", alt: ["Formiga observa trigo, cobre e um contêiner de carga", "Formiga examines wheat, copper and a cargo container", "Formiga examina trigo, cobre y un contenedor de carga"] },
  ouro: { src: "/mercados/editorial/ouro-v1.webp", alt: ["Harpia analisa barras de ouro", "Harpia examines gold bars", "Harpia analiza barras de oro"] },
  petroleo: { src: "/mercados/editorial/petroleo-v1.webp", alt: ["Lobo observa barris de petróleo, uma refinaria e um petroleiro", "Lobo examines oil barrels, a refinery and a tanker", "Lobo analiza barriles de petróleo, una refinería y un buque petrolero"] },
  etfs: { src: "/mercados/editorial/etfs-v1.webp", alt: ["Harpia analisa duas carteiras de ETF com empresas em comum", "Harpia compares two ETF baskets with overlapping holdings", "Harpia compara dos carteras de ETF con empresas en común"] },
  "fundos-imobiliarios": { src: "/mercados/editorial/fundos-imobiliarios-v1.webp", alt: ["Lobo estuda uma maquete com galpão logístico, edifício comercial e centro de compras", "Lobo studies a model with a logistics warehouse, office building, and shopping center", "Lobo estudia una maqueta con un almacén, un edificio de oficinas y un centro comercial"] },
} as const;

export function hasEditorialMarketArt(slug: MarketSlug): slug is keyof typeof editorialMarketArt {
  return Object.hasOwn(editorialMarketArt, slug);
}

export function CommodityReadingPanel({ content }: { content: CommodityReadingContent }) {
  return (
    <section className="market-reading-case px-5 py-8 md:px-8 md:py-12" aria-labelledby="market-worked-case">
      <div className="market-reading-grid mx-auto grid max-w-7xl gap-7 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="market-editorial-kicker"><span aria-hidden="true" /> {content.eyebrow}</p>
          <h2 id="market-worked-case" className="scroll-mt-28 mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">{content.title}</h2>
          <h3 className="mt-5 text-xl font-bold">{content.caseTitle}</h3>
          <p className="mt-3 leading-7">{content.scenario}</p>
          <p className="market-reading-summary mt-5 p-4 font-semibold leading-7">{content.takeaway}</p>
          <p className="market-reading-disclaimer mt-4 text-sm leading-6">{content.disclaimer}</p>
        </div>
        <div className="market-reading-watch">
          <h3 className="text-xl font-bold">{content.monitorTitle}</h3>
          <dl className="mt-4">
            {content.monitor.map((point) => (
              <div key={point.title} className="market-reading-point py-4">
                <dt className="font-bold">{point.title}</dt>
                <dd className="mt-1 leading-7">{point.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function EditorialMarketHero({
  slug, locale, title, subtitle, startId,
}: {
  slug: keyof typeof editorialMarketArt;
  locale: Locale;
  title: string;
  subtitle: string;
  startId?: string;
}) {
  const art = editorialMarketArt[slug];
  const language = locale === "pt" ? 0 : locale === "es" ? 2 : 1;
  return (
    <section className="market-editorial-hero px-5 md:px-8">
      <div className="mx-auto grid max-w-7xl min-w-0 items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div className="min-w-0">
          <p className="market-editorial-kicker">
            <span aria-hidden="true" /> {["Biblioteca de Mercados", "Market Library", "Biblioteca de Mercados"][language]}
          </p>
          <h1>{title}</h1>
          <p className="market-editorial-lead">{subtitle}</p>
          {startId ? (
            <a className="market-editorial-start" href={`#${startId}`}>
              {["Começar pelo básico", "Start with the basics", "Empezar por lo básico"][language]}
            </a>
          ) : null}
        </div>
        <figure className="market-editorial-art">
          <AdaptiveEditorialImage src={art.src} alt={art.alt[language]} width={1240} height={827} priority
            sizes="(min-width: 1280px) 650px, (min-width: 1024px) 52vw, 92vw" />
        </figure>
      </div>
    </section>
  );
}

export function MarketInstitutionalHero({ page, locale }: { page: InstitutionalMarketPage; locale: Locale }) {
  if (hasEditorialMarketArt(page.slug)) {
    return <EditorialMarketHero slug={page.slug} locale={locale} title={page.hero.title} subtitle={page.hero.subtitle} startId={page.sections[0]?.id} />;
  }

  return (
    <section className="market-institutional-hero relative overflow-hidden px-5 pb-12 pt-28 md:px-8 md:pb-20 md:pt-36">
      <div className="absolute inset-0 terminal-grid opacity-40" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-gold/[0.08] blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.55 }}>
          <p className="text-xs font-black uppercase tracking-[0.34em] text-gold">Varejo Investidor | Mercados</p>
          <h1 className="mt-5 font-serif text-4xl leading-[0.98] tracking-[-0.05em] text-paper md:text-6xl lg:text-7xl">{page.hero.title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-paper/[0.68] md:text-xl">{page.hero.subtitle}</p>
        </motion.div>
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.65, delay: 0.08 }}
          className={`relative min-h-[280px] overflow-hidden border border-gold/[0.22] bg-black shadow-premium md:min-h-[380px] ${page.hero.imagePanelClass ?? "bg-black"}`}
        >
          <Image
            src={page.hero.image}
            alt={page.hero.imageAlt}
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 1024px) 44vw, 92vw"
            className={
              page.hero.imageFit === "contain"
                ? "h-full max-h-[440px] w-full bg-transparent object-contain object-bottom px-1 pb-1 pt-2"
                : "h-full max-h-[420px] w-full bg-transparent object-cover object-center"
            }
          />
          <div
            className={
              page.hero.imageFit === "contain"
                ? "absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent"
                : "absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent"
            }
            aria-hidden="true"
          />
        </motion.div>
      </div>
    </section>
  );
}

const chapterMarks: Partial<Record<MarketSlug, readonly FinanceMark[]>> = {
  etfs: ["basket", "liquidity", "lots", "balance", "pips", "growth", "balance", "risk", "basket", "research"],
  ouro: ["reserve", "bullion", "world", "balance", "pips", "growth", "risk", "lots", "capital", "research"],
};

const etfFamilies = ["world", "lots", "bullion", "reserve"] as const;
const etfGrid = ["world", "growth", "bullion", "capital", "world", "reserve"] as const;
const goldGrid = ["bullion", "basket", "time", "factory", "reserve"] as const;

export function InstitutionalMarketSections({
  page,
  locale,
  currentSlug,
}: {
  page: InstitutionalMarketPage;
  locale: Locale;
  currentSlug: MarketSlug;
}) {
  const ui = marketUi(locale);
  const signalsHref = locale === "pt" ? "/sinais" : localizedPath("/sinais", locale);
  const educationHref = locale === "pt" ? "/educacao" : localizedPath("/educacao", locale);
  const insightsHref = getPublisherHubPath(locale);

  return (
    <>
      {page.sections.map((section, index) => {
        const phase = sectionPhase(index, section.title, locale);
        const mark = chapterMarks[currentSlug]?.[index];
        const [leigo, ...restParagraphs] = section.paragraphs;
        const bridge = phase.depth === "intro" || phase.depth === "core" ? restParagraphs.slice(0, 1) : [];
        const after3d =
          phase.depth === "intro" || phase.depth === "core"
            ? restParagraphs.slice(bridge.length)
            : restParagraphs;

        return (
        <section key={section.id} id={section.id} className="market-editorial-chapter scroll-mt-28 px-5 py-12 md:px-8 md:py-16">
          <div className="mx-auto max-w-7xl">
            <motion.article
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.02 }}
              className="market-editorial-chapter-card terminal-module relative overflow-hidden border border-gold/[0.2] bg-white p-6 text-paper shadow-fine md:p-9"
            >
              <div className="absolute inset-0 terminal-grid opacity-[0.22]" aria-hidden="true" />
              <div className="relative">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-rise">{phase.badge}</p>
                {section.eyebrow ? (
                  <p className="mt-2 text-xs font-black uppercase tracking-[0.28em] text-gold">{section.eyebrow}</p>
                ) : null}
                <div className="mt-3 flex min-w-0 items-start gap-3 sm:items-center sm:gap-4" data-market-symbols={mark ? section.id : undefined}>
                  {mark ? <FinanceCardMark kind={mark} className="mt-0.5 !size-10 sm:!size-12" /> : null}
                  <h2 className="min-w-0 break-words font-serif text-3xl leading-[1.05] tracking-[-0.04em] md:text-5xl">{section.title}</h2>
                </div>
                {leigo ? (
                  <div className="market-editorial-intro mt-5 rounded-sm border border-rise/35 bg-rise/[0.06] p-5">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rise">{phase.leigoHint}</p>
                    <p className="mt-3 text-base leading-8 text-paper/[0.82]">{leigo}</p>
                  </div>
                ) : null}
                {bridge.length ? (
                  <div className="mt-4 space-y-4 text-base leading-8 text-paper/[0.68]">
                    {bridge.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ) : null}
                <figure className="market-card-original-art" data-market-card-illustration={section.id}>
                  <Image
                    src={`/markets/card-art/${currentSlug}/${String(index + 1).padStart(2, "0")}.webp`}
                    width={768}
                    height={512}
                    sizes="(max-width: 780px) 91vw, (max-width: 1320px) 90vw, 1170px"
                    loading="lazy"
                    alt=""
                    unoptimized
                  />
                </figure>
                <div className="market-editorial-diagram">
                  <InstitutionalSectionArchitecture3D
                    slug={currentSlug}
                    sectionIndex={index}
                    title={section.title}
                    locale={locale}
                  />
                </div>
                {after3d.length ? (
                  <div className="mt-5 space-y-4 border-t border-gold/[0.12] pt-5 text-base leading-8 text-paper/[0.68]">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gold/80">
                      {locale === "pt" ? "Aprofundamento" : locale === "es" ? "Profundización" : "Deeper detail"}
                    </p>
                    {after3d.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ) : null}
                {section.bullets?.length ? (
                  <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                    {section.bullets.map((item) => (
                      <li key={item} className="flex gap-3 border border-gold/[0.14] bg-paper/[0.04] px-4 py-3 text-sm leading-6 text-paper/[0.76]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.cards?.length ? (
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {section.cards.map((card, cardIndex) => (
                      <div key={card.title} className="min-w-0 border border-gold/[0.18] bg-paper/[0.04] p-5">
                        <div className="flex items-center gap-3">
                          {mark ? <FinanceCardMark kind={currentSlug === "etfs" && index === 2 ? etfFamilies[cardIndex] ?? mark : mark} className="!size-9 [&>svg]:size-5" /> : null}
                          <h3 className="min-w-0 break-words font-serif text-2xl tracking-[-0.04em] text-paper">{card.title}</h3>
                        </div>
                        <p className="mt-3 text-sm leading-7 text-paper/[0.66]">{card.text}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
                {section.visualGrid?.length ? (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 [perspective:900px]">
                    {section.visualGrid.map((item, vIndex) => (
                      <motion.div
                        key={item.label}
                        initial={hasEditorialMarketArt(currentSlug) ? false : { opacity: 0, rotateX: 14, y: 12 }}
                        whileInView={hasEditorialMarketArt(currentSlug) ? undefined : { opacity: 1, rotateX: 6, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: vIndex * 0.04 }}
                        whileHover={hasEditorialMarketArt(currentSlug) ? undefined : { rotateY: -5, z: 12 }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="border border-gold/[0.22] bg-ink p-4 text-paper shadow-fine"
                      >
                        <div className="flex items-center gap-2.5">
                          {mark ? <FinanceCardMark kind={(currentSlug === "etfs" ? etfGrid[vIndex] : goldGrid[vIndex]) ?? mark} className="!size-9 [&>svg]:size-5" /> : null}
                          <p className="min-w-0 break-words text-xs font-black uppercase tracking-[0.11em] text-gold">{item.label}</p>
                        </div>
                        {item.detail ? <p className="mt-2 text-sm leading-6 text-paper/[0.68]">{item.detail}</p> : null}
                      </motion.div>
                    ))}
                  </div>
                ) : null}
                {section.disclaimer ? (
                  <p className="mt-6 border-l-2 border-gold/40 pl-4 text-xs leading-6 text-paper/[0.52]">{section.disclaimer}</p>
                ) : null}
              </div>
            </motion.article>
          </div>
        </section>
      );
      })}

      {page.showForexBroker || page.showCryptoBroker ? (
        <section className="px-5 py-12 md:px-8 md:py-16">
          <div className="mx-auto max-w-7xl text-center">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-gold">{ui.brokerSection}</p>
          </div>
          <div className="mx-auto mt-8 max-w-7xl">
            {page.showForexBroker ? <PartnerBrokerMarketCard locale={locale} kind="forex" /> : null}
            {page.showCryptoBroker ? (
              <div className={page.showForexBroker ? "mt-6" : ""}>
                <PartnerBrokerMarketCard locale={locale} kind="crypto" />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl border border-gold/[0.28] bg-ink p-7 shadow-premium md:p-10">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-gold">{ui.researchEyebrow}</p>
          <h2 className="mt-4 font-serif text-4xl tracking-[-0.04em] text-paper md:text-5xl">{ui.researchTitle}</h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-paper/[0.68]">{ui.researchText}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={signalsHref} className="premium-button-gold inline-flex min-h-12 items-center justify-center border border-gold bg-gold px-7 py-4 text-xs font-black uppercase tracking-[0.16em] text-ink transition hover:-translate-y-0.5">
              {ui.researchCta}
            </a>
            <a href={educationHref} className="inline-flex min-h-12 items-center justify-center border border-paper/20 px-7 py-4 text-xs font-black uppercase tracking-[0.16em] text-paper transition hover:border-gold hover:text-gold">
              {ui.educationCta}
            </a>
            <a href={insightsHref} className="inline-flex min-h-12 items-center justify-center border border-paper/20 px-7 py-4 text-xs font-black uppercase tracking-[0.16em] text-paper transition hover:border-gold hover:text-gold">
              Insights
            </a>
          </div>
          <p className="mt-10 text-xs font-black uppercase tracking-[0.22em] text-gold/80">{ui.relatedMarkets}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {relatedMarketSlugs(locale, currentSlug).map((slug) => (
                <a
                  key={slug}
                  href={locale === "pt" ? `/${slug}` : localizedPath(`/${slug}`, locale)}
                  className="border border-gold/[0.24] bg-paper/[0.04] px-4 py-2 text-sm font-semibold text-paper/[0.75] transition hover:border-gold hover:text-gold"
                >
                  {getMarketLabel(slug, locale)}
                </a>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
