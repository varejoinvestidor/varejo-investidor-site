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
              <div>
                <span className={styles.eyebrow}>Varejo Investidor · Formação complementar</span>
                <h2 id="mesa-ebook-title">Vivendo de Mesa Proprietária</h2>
                <p>Antes de pagar por uma avaliação, entenda como funciona uma mesa proprietária, quais regras podem limitar suas operações e como estruturar sua gestão de risco. Um material educacional pensado para traders que desejam estudar esse mercado com mais critério e disciplina.</p>
                <ul>
                  <li>Ebook sobre mesas proprietárias e programas de avaliação.</li>
                  <li>Planilha de gerenciamento de risco para organizar suas operações.</li>
                  <li>Estudo de custos, limites de perda e regras de consistência.</li>
                </ul>
                <p className={styles.ebookNote}>Material educacional: não garante aprovação, acesso a capital financiado, saques ou resultados financeiros. Consulte as regras oficiais de cada programa.</p>
              </div>
              <div className={styles.ebookPurchase}>
                <FinanceCardMark kind="research" />
                <span className={styles.eyebrow}>Ebook + planilha</span>
                <strong className={styles.ebookPrice}>R$ 79,90</strong>
                <p>Pagamento único · Edição em português</p>
                <button type="button" className={styles.ebookDisabled} disabled>Disponível em breve</button>
                <p className={styles.ebookNote}>A nova oferta está em preparação. O pagamento será liberado após a validação.</p>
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
