"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { ReactNode } from "react";
import { SiteChrome, SupportFooter, fadeUp, useSiteLocale } from "../SiteSections";
import { LANGUAGE_CATALOG } from "../../i18n/languageCatalog";
import { localizedPath } from "../../i18n/routing";
import { partnersCopyFor } from "../../partners/copy";
import { commercialCopyFor } from "../../partners/commercial";
import { journeyCopyFor } from "../../partners/journey";
import { PartnerForm } from "./PartnerForm";
import { EarningsSimulator } from "./EarningsSimulator";
import { GlobalAmbitionFigure } from "./GlobalAmbitionFigure";
import { PartnershipEcosystem } from "./PartnershipEcosystem";

function Section({
  id,
  eyebrow,
  title,
  text,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <section id={id} className="border-t border-white/10 px-5 py-16 md:px-8 md:py-24">
      <motion.div {...fadeBlock} className="mx-auto max-w-6xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">{eyebrow}</p>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.05] tracking-[-0.04em] text-paper md:text-5xl">{title}</h2>
        {text ? <p className="mt-5 max-w-3xl text-base leading-8 text-paper/70 md:text-lg">{text}</p> : null}
        {children}
      </motion.div>
    </section>
  );
}

const fadeBlock = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45 },
};

export default function PartnersPage() {
  const { locale, changeLocale, t } = useSiteLocale();
  const copy = partnersCopyFor(locale);
  const commercial = commercialCopyFor(locale);
  const journey = journeyCopyFor(locale);

  return (
    <div className="min-h-screen bg-ink text-paper">
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main className="page-content">
        <section className="px-5 pb-20 pt-28 md:px-8 md:pb-28 md:pt-36">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-gold">{copy.heroEyebrow}</p>
              <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[0.98] tracking-[-0.045em] md:text-7xl">{copy.heroTitle}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-paper/75">{copy.heroSubtitle}</p>
              <p className="mt-4 max-w-2xl text-base leading-8 text-paper/60">{copy.heroText}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#form-afiliado" className="inline-flex min-h-12 items-center justify-center bg-gold px-6 text-xs font-black uppercase tracking-[0.16em] text-ink">
                  {journey.cta}
                </a>
                <a href="#ecossistema" className="inline-flex min-h-12 items-center justify-center border border-white/20 px-6 text-xs font-black uppercase tracking-[0.16em]">
                  {copy.ctaEcosystem}
                </a>
              </div>
            </div>
            <div className="min-w-0 space-y-6">
              <Image
                src="/characters/partners-trio-formal.webp"
                alt="Varejo Investidor Partners"
                width={1536}
                height={1024}
                priority
                sizes="(min-width: 1024px) 440px, (min-width: 640px) 520px, 90vw"
                className="mx-auto block h-auto w-full max-w-[520px] object-contain"
              />
            <div className="border border-white/10 px-6 py-10 md:px-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">{copy.visionEyebrow}</p>
              <p className="mt-6 font-serif text-5xl tracking-[-0.04em] text-paper md:text-6xl">{copy.visionFigure}</p>
              <p className="mt-4 text-sm leading-7 text-paper/55">{copy.visionNote}</p>
            </div>
            </div>
          </motion.div>
        </section>

        <section id="visao" className="border-t border-white/10 px-5 py-16 md:px-8 md:py-24">
          <motion.div {...fadeBlock} className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">{copy.visionEyebrow}</p>
              <h2 className="mt-4 font-serif text-4xl leading-[1.05] text-paper md:text-5xl">{copy.visionTitle}</h2>
              <p className="mt-5 text-base leading-8 text-paper/70 md:text-lg">{copy.visionText}</p>
              <p className="mt-6 text-sm leading-7 text-paper/45">{copy.visionNote}</p>
            </div>
            <GlobalAmbitionFigure label={copy.visionTitle} />
          </motion.div>
        </section>

        <Section id="ecossistema" eyebrow={journey.eyebrow} title={journey.title} text={journey.text}>
          <p className="mt-6 max-w-3xl font-serif text-2xl leading-snug text-paper">{journey.motto}</p>
          <div className="mt-12 grid gap-12 lg:grid-cols-3">
            {journey.stages.map((stage, index) => (
              <article key={stage.title} id={index === 0 ? "afiliados" : undefined}>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-serif text-3xl tracking-[-0.03em]">{stage.title}</h3>
                <p className="mt-4 text-sm leading-7 text-paper/70">{stage.lead}</p>
                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-paper/50">{stage.dutiesTitle}</p>
                <ul className="mt-3 space-y-2 text-sm text-paper/75">
                  {stage.duties.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-paper/50">{stage.benefitsTitle}</p>
                <ul className="mt-3 space-y-2 text-sm text-paper/75">
                  {stage.benefits.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-6 text-paper/45">{stage.note}</p>
              </article>
            ))}
          </div>
          <a href="#form-afiliado" className="mt-10 inline-flex min-h-12 items-center justify-center bg-gold px-6 text-xs font-black uppercase tracking-[0.16em] text-ink">
            {journey.cta}
          </a>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-paper/60">{journey.sub}</p>
        </Section>

        <Section id="remuneracao" eyebrow={commercial.earnEyebrow} title={commercial.earnTitle} text={commercial.earnText}>
          <p className="mt-6 max-w-3xl border border-gold/30 px-4 py-3 text-sm leading-7 text-paper/75">{commercial.earnPending}</p>
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            <article>
              <h3 className="font-serif text-3xl">{commercial.affiliateTitle}</h3>
              <p className="mt-4 text-sm leading-7 text-paper/70">{commercial.affiliateLead}</p>
              <ul className="mt-4 space-y-2 text-sm text-paper/75">
                {commercial.affiliateItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article>
              <h3 className="font-serif text-3xl">{commercial.leaderTitle}</h3>
              <p className="mt-4 text-sm leading-7 text-paper/70">{commercial.leaderLead}</p>
              <ul className="mt-4 space-y-2 text-sm text-paper/75">
                {commercial.leaderItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article>
              <h3 className="font-serif text-3xl">{commercial.economicTitle}</h3>
              <p className="mt-4 text-sm leading-7 text-paper/70">{commercial.economicLead}</p>
              <ul className="mt-4 space-y-2 text-sm text-paper/75">
                {commercial.economicItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-6 text-paper/45">{journey.evolutionNote}</p>
            </article>
          </div>
        </Section>

        <Section id="simulador" eyebrow={commercial.simEyebrow} title={commercial.simTitle} text={commercial.simText}>
          <EarningsSimulator copy={commercial} />
        </Section>

        <Section id="ecossistema-3d" eyebrow={commercial.ecoEyebrow} title={commercial.ecoTitle} text={commercial.ecoText}>
          <div className="mt-10">
            <PartnershipEcosystem copy={commercial} />
          </div>
        </Section>

        <Section id="jornada" eyebrow={journey.visualEyebrow} title={journey.visualTitle} text={journey.visualText}>
          <div className="mt-10">
            <PartnershipEcosystem copy={commercial} layers={journey.layers} />
          </div>
          <h3 className="mt-12 font-serif text-3xl">{journey.evolutionTitle}</h3>
          <ol className="mt-6 grid gap-4 md:grid-cols-2">
            {journey.evolution.map((step, index) => (
              <li key={step} className="border border-white/10 px-4 py-4 text-sm leading-7 text-paper/80">
                <span className="mr-3 text-gold">{String(index + 1).padStart(2, "0")}</span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm leading-7 text-paper/60">{journey.evolutionNote}</p>
          <h3 className="mt-12 font-serif text-3xl">{journey.meritTitle}</h3>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {journey.pillars.map((pillar) => (
              <li key={pillar} className="border border-white/10 px-4 py-4 text-sm text-paper/80">
                {pillar}
              </li>
            ))}
          </ul>
          <a href="#form-afiliado" className="mt-10 inline-flex min-h-12 items-center justify-center bg-gold px-6 text-xs font-black uppercase tracking-[0.16em] text-ink">
            {journey.cta}
          </a>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-paper/60">{journey.sub}</p>
        </Section>

        <Section id="fluxo" eyebrow={commercial.flowEyebrow} title={commercial.flowTitle} text={commercial.flowText}>
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {commercial.flowSteps.map((step) => (
              <li key={step.title} className="border border-white/10 px-4 py-4">
                <h3 className="font-serif text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-paper/65">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs leading-6 text-paper/45">{commercial.flowNote}</p>
        </Section>

        <Section eyebrow={copy.rewardsEyebrow} title={copy.rewardsTitle} text={copy.rewardsText}>
          <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
            {copy.rewards.map((group) => (
              <div key={group.title}>
                <h3 className="font-serif text-2xl">{group.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-paper/70">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-xs leading-6 text-paper/45">{copy.rewardsNote}</p>
        </Section>

        <Section id="escritorios" eyebrow={copy.officesEyebrow} title={copy.officesTitle} text={copy.officesSubtitle}>
          <p className="mt-4 max-w-3xl text-base leading-8 text-paper/70">{copy.officesText}</p>
          <ul className="mt-6 grid gap-2 text-sm text-paper/75 md:grid-cols-2">
            {copy.officesItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-6 text-paper/45">{copy.officesNote}</p>
          <a href="#form-escritorio" className="mt-6 inline-flex text-xs font-black uppercase tracking-[0.16em] text-gold">
            {copy.officesCta}
          </a>
          <PartnerForm
            id="form-escritorio"
            category="office"
            copy={copy}
            locale={locale}
            extra={["city", "experience", "structure", "investment", "proposal"]}
          />
        </Section>

        <Section id="elite-desk" eyebrow={copy.deskEyebrow} title={copy.deskTitle} text={copy.deskText}>
          <ul className="mt-6 grid gap-2 text-sm text-paper/75 md:grid-cols-2">
            {copy.deskAreas.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-paper/60">{copy.deskMore}</p>
          <p className="mt-3 text-xs leading-6 text-paper/45">{copy.deskNote}</p>
          <a href="#form-analista" className="mt-6 inline-flex text-xs font-black uppercase tracking-[0.16em] text-gold">
            {copy.deskCta}
          </a>
          <PartnerForm
            id="form-analista"
            category="analyst"
            copy={copy}
            locale={locale}
            extra={["specialty", "history", "links", "presentation"]}
          />
        </Section>

        <Section eyebrow={copy.productsEyebrow} title={copy.productsTitle}>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {copy.products.map((product) => (
              <article key={product.title}>
                <h3 className="font-serif text-3xl">{product.title}</h3>
                <p className="mt-3 text-sm leading-7 text-paper/70">{product.text}</p>
                <p className="mt-3 text-sm font-semibold leading-7 text-paper">{product.price}</p>
                <a href={localizedPath(product.href, locale)} className="mt-5 inline-flex text-xs font-black uppercase tracking-[0.16em] text-gold">
                  {product.cta}
                </a>
              </article>
            ))}
          </div>
          <p className="mt-8 text-sm text-paper/50">
            <a className="text-gold" href="/formiga">Formiga</a>
            {" · "}
            <a className="text-gold" href="/lobo">Lobo</a>
            {" · "}
            <a className="text-gold" href="/harpia">Harpia</a>
          </p>
        </Section>

        <Section eyebrow={copy.globalEyebrow} title={copy.globalTitle} text={copy.globalText}>
          <ul className="mt-8 flex flex-wrap gap-2">
            {LANGUAGE_CATALOG.map((lang) => (
              <li key={lang.locale} className="border border-white/10 px-3 py-2 text-xs uppercase tracking-[0.14em] text-paper/70">
                {lang.nativeName}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="formularios" eyebrow={journey.eyebrow} title={journey.cta}>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-paper/65">{journey.sub}</p>
          <div className="mt-6">
            <PartnerForm id="form-afiliado" category="affiliate" copy={copy} locale={locale} />
          </div>
        </Section>

        <Section id="central" eyebrow={copy.centralEyebrow} title={copy.centralTitle} text={copy.centralText}>
          <a href="#form-afiliado" className="mt-8 inline-flex min-h-12 items-center justify-center border border-gold px-6 text-xs font-black uppercase tracking-[0.16em] text-gold">
            {copy.centralCta}
          </a>
          <p className="mt-4 max-w-2xl text-xs leading-6 text-paper/45">{copy.centralNote}</p>
        </Section>
      </main>
      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </div>
  );
}
