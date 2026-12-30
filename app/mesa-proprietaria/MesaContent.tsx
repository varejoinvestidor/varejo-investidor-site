import { withEstablishedLocaleCopy, type EstablishedLocale } from "../../src/i18n/locales";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { shareLocale } from "../../src/seo/shareLocale";
import { absoluteSiteUrl, SITE_NAME } from "../../src/config/site";
import { ESTABLISHED_LOCALES, SupportedLocale, isRtlLocale, localeToHtmlLang } from "../../src/i18n/locales";
import { localizedPath, verifiedLocalizedPath } from "../../src/i18n/routing";
import { pt, type DeskCopy } from "./copy";
import { rolloutDeskCopy } from "./copy-rollout";
import { europe } from "./copy-europe";
import { asia } from "./copy-asia";
import { other } from "./copy-other";
import { businessCopy, DeskBusinessModels, DeskBusinessExamples } from "./BusinessSections";
import { FinanceCardMark, type FinanceMark } from "../../src/components/FinanceCardVisual";
import { DeskLayoutShell } from "./layout-shell";
import styles from "./prop-desk.module.css";

const route = "/mesa-proprietaria";
const copy: Record<SupportedLocale, DeskCopy> = { ...withEstablishedLocaleCopy({ pt, ...europe, ...asia, ...other } satisfies Record<EstablishedLocale, DeskCopy>), ...rolloutDeskCopy };
const modelMarks: FinanceMark[] = ["reserve", "research"];
const riskMarks: FinanceMark[] = ["risk", "balance", "time", "capital"];
const art = "/markets/card-art/forex/08.webp";

export function mesaMetadata(locale: SupportedLocale): Metadata {
  const c = copy[locale];
  const rollout = locale === "uk" || locale === "ms";
  const canonical = absoluteSiteUrl(rollout ? `/${locale}${route}` : localizedPath(route, locale));
  const title = `${c.title} | ${SITE_NAME}`;
  const description = c.intro;
  return {
    title, description,
    alternates: {
      canonical,
      languages: {
        "x-default": absoluteSiteUrl(localizedPath(route, "en")),
        ...Object.fromEntries((rollout ? [...ESTABLISHED_LOCALES, "uk", "ms"] as const : ESTABLISHED_LOCALES).map((language) => [language === "tl" ? "fil" : localeToHtmlLang(language), absoluteSiteUrl(language === "uk" || language === "ms" ? `/${language}${route}` : localizedPath(route, language))])),
      },
    },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, type: "website", locale: shareLocale(locale), images: [absoluteSiteUrl(art)] },
    twitter: { card: "summary_large_image", title, description, images: [absoluteSiteUrl(art)] },
  };
}

const refs = [
  [3, "https://ftmo.com/en/trading-objectives/"],
  [5, "https://ftmo.com/en/forbidden-trading-practices/"],
] as const;

export function MesaContent({ locale }: { locale: SupportedLocale }) {
  const c = copy[locale];
  const business = businessCopy[locale];
  const forex = verifiedLocalizedPath("/forex", locale);
  return (
    <DeskLayoutShell initialLocale={locale}>
      <main className={styles.page} lang={localeToHtmlLang(locale)} dir={isRtlLocale(locale) ? "rtl" : "ltr"}>
        <div className={styles.wrap}>
          <header className={styles.hero}>
            <div>
              {forex ? <Link className={styles.eyebrow} href={forex}>{c.labels[0]}</Link> : <span className={styles.eyebrow}>{c.labels[0]}</span>}
              <h1>{c.title}</h1>
              <p>{c.intro}</p>
              <a className={styles.button} href="#elite"><span>{c.labels[5]}</span><span className={styles.ctaArrow} aria-hidden="true">↓</span></a>
            </div>
            <div className={styles.art}>
              <Image src={art} alt="" fill sizes="(max-width: 760px) 100vw, 500px" priority />
            </div>
          </header>
          {locale === "pt" && (
            <section id="vivendo-de-mesa-proprietaria" className={styles.ebookBanner} aria-labelledby="mesa-ebook-title">
              <div className="grid min-w-0 gap-6 md:grid-cols-[minmax(150px,240px)_minmax(0,1fr)] md:items-center lg:grid-cols-[minmax(160px,220px)_minmax(0,1fr)_minmax(180px,240px)]">
                <div className="mx-auto w-full max-w-[220px]">
                  <Image src="/products/ebook-mesa-proprietaria.png" alt="Capa do ebook Vivendo de Mesa Proprietária" width={768} height={1200}
                    className="h-auto max-h-[330px] w-full rounded-sm object-contain" sizes="(max-width: 768px) 70vw, 220px" />
                </div>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className={styles.ebookKicker}>Varejo Investidor · Formação complementar</p>
                  <h2 id="mesa-ebook-title" className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Vivendo de Mesa Proprietária</h2>
                  <p className="mt-4 text-base leading-7">Antes de pagar por uma avaliação, entenda como funcionam as mesas proprietárias, as regras operacionais do Forex, os limites de perda e a gestão de risco. Um material educacional para traders que desejam estudar esse mercado com mais critério e disciplina.</p>
                  <p className="mt-3 text-sm leading-7">Ebook revisado de 110 páginas + planilha de gerenciamento de risco. Estudo de custos, regras de consistência, programas de avaliação e execução. Material educacional, sem garantia de aprovação, acesso a capital financiado, saques ou resultados financeiros.</p>
                </div>
                <aside data-mesa-purchase className={`min-w-0 rounded-sm border border-neutral-500/40 p-5 text-center md:col-span-2 lg:col-span-1 ${styles.ebookPurchase}`}>
                  <p className="text-sm font-semibold">Pagamento único</p>
                  <p className="mt-2 font-serif text-4xl leading-tight"><bdi>R$ 79,90</bdi></p>
                  <a href="https://lastlink.com/p/C31E62179/checkout-payment/" className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-sm vi-site-btn vi-site-btn-primary px-4 py-3 font-semibold">Compre agora</a>
                </aside>
              </div>
            </section>
          )}
          <nav className={styles.jump} aria-label={c.title}>
            {[
              [c.labels[1], "modelos"], [business.business, "negocio"], [c.labels[2], "etapas"], [c.labels[3], "risco"],
              [business.scenarios, "demonstrativos"], [c.labels[5], "elite"], [c.labels[6], "perguntas"],
            ].map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <section id="modelos" className={styles.section}>
            <h2>{c.labels[1]}</h2>
            <div className={styles.grid}>{c.model.map(([title, body], index) => <article key={title} className={styles.card}><FinanceCardMark kind={modelMarks[index] ?? "reserve"} /><h3>{title}</h3><p>{body}</p></article>)}</div>
          </section>
          <DeskBusinessModels locale={locale} />
          <section id="etapas" className={styles.section}>
            <h2>{c.labels[2]}</h2>
            <ol className={styles.steps}>{c.phases.map(([title, body], i) => <li key={title} className={styles.card}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{body}</p></li>)}</ol>
          </section>
          <section id="risco" className={styles.section}>
            <h2>{c.labels[3]}</h2>
            <div className={styles.grid}>{c.risks.map(([title, body], index) => <article key={title} className={styles.card}><FinanceCardMark kind={riskMarks[index] ?? "risk"} /><h3>{title}</h3><p>{body}</p></article>)}</div>
            <aside className={styles.example}><h3>{c.labels[4]}</h3><p>{c.example}</p></aside>
          </section>
          <DeskBusinessExamples locale={locale} />
          <section id="elite" className={`${styles.section} ${styles.elite}`}>
            <h2>{c.labels[5]}</h2>
            <p>{c.elite}</p>
            <ul>{c.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link className={styles.button} href={localizedPath("/sinais", locale)}>{c.labels[7]}</Link>
          </section>
          <section id="perguntas" className={styles.section}>
            <h2>{c.labels[6]}</h2>
            {c.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </section>
          <aside className={styles.refs}>
            <h2>{c.labels[8]}</h2>
            <ul>{refs.map(([i, href]) => <li key={href}><a href={href} hrefLang="en" target="_blank" rel="noopener noreferrer">FTMO · {c.labels[i]}</a></li>)}</ul>
            <p><a href="https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions" hrefLang="en" target="_blank" rel="noopener noreferrer">Topstep · {business.business}</a></p>
            <p>{c.note}</p>
          </aside>
        </div>
      </main>
    </DeskLayoutShell>
  );
}
