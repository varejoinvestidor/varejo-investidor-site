"use client";

import { FinanceCardMark, type FinanceMark } from "../../src/components/FinanceCardVisual";
import { FaqEditorialHeading } from "../../src/components/FaqEditorialArt";
import { SiteChrome, SupportFooter, useSiteLocale } from "../../src/components/SiteSections";
import { isRtlLocale, localeToHtmlLang } from "../../src/i18n";
import { localizedPath, verifiedLocalizedPath } from "../../src/i18n/routing";
import { toolsDirectoryCopy } from "../../src/data/toolsDirectoryCopy";

const routes = ["calculadora-forex", "calendario-economico", "calculadora-juros-compostos", "raio-x-carteira-global", "ichimoku", "painel-global"] as const;
const toolMarks = {
  "calculadora-forex": "pips",
  "calendario-economico": "time",
  "calculadora-juros-compostos": "growth",
  "raio-x-carteira-global": "balance",
  ichimoku: "volume",
  "painel-global": "world",
} satisfies Record<(typeof routes)[number], FinanceMark>;

export function ToolsDirectory() {
  const { locale, t, changeLocale } = useSiteLocale();
  const lang = locale === "pt" || locale === "es" || locale === "uk" || locale === "ms" ? locale : "en";
  const c = toolsDirectoryCopy[lang];
  const path = (href: string) => lang === "uk" || lang === "ms" ? verifiedLocalizedPath(href, locale) : localizedPath(href, locale);
  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main className="vi-tools-hub" lang={localeToHtmlLang(lang)} dir="ltr">
        <section className="vi-tools-hero">
          <div className="vi-tools-wrap vi-tools-hero-grid">
            <div>
              <p className="vi-tools-kicker">{c.kicker}</p>
              <h1>{c.title}</h1>
              <p className="vi-tools-intro">{c.intro}</p>
              <div className="vi-tools-actions">
                <a className="vi-tools-button vi-tools-primary" href="#catalogo">{c.explore}</a>
                {path("/plataformas") && <a className="vi-tools-button" href={path("/plataformas")!}>{c.platforms}</a>}
              </div>
            </div>
            <aside className="vi-tools-panel vi-tools-path" aria-label={c.flow}>
              <h2>{c.flow}</h2>
              <ol>{c.steps.map(([title, detail], index) => <li key={title}><span aria-hidden="true">0{index + 1}</span><div><strong>{title}</strong><p>{detail}</p></div></li>)}</ol>
            </aside>
          </div>
        </section>
        <section className="vi-tools-wrap vi-tools-section" id="catalogo" aria-labelledby="vi-tool-catalog-title">
          <p className="vi-tools-kicker">{c.explore}</p>
          <h2 id="vi-tool-catalog-title">{c.catalog}</h2>
          <div className="vi-tools-grid">
            {c.cards.map(([group, title, use, caution], index) => (
              <article className="vi-tools-panel vi-tools-card" key={routes[index]}>
                <FinanceCardMark kind={toolMarks[routes[index]] ?? "world"} className="vi-tools-icon" />
                <p className="vi-tools-kicker">{group}</p>
                <h3>{title}</h3>
                <p>{use}</p>
                <p className="vi-tools-caution"><strong>{c.check}</strong> {caution}</p>
                {path("/ferramentas/" + routes[index]) && <a className="vi-tools-button" href={path("/ferramentas/" + routes[index])!} aria-label={c.open + " " + title}>{c.open} <span aria-hidden="true">→</span></a>}
              </article>
            ))}
            {locale === "pt" && <article className="vi-tools-panel vi-tools-card">
              <FinanceCardMark kind="volume" className="vi-tools-icon" />
              <p className="vi-tools-kicker">Nível Lobo · treino prático</p>
              <h3>Laboratório de Trade</h3>
              <p>Observe o gráfico avançar, decida comprar, vender ou observar e reveja o desfecho simulado em 84 desafios, distribuídos por sete técnicas (12 por técnica).</p>
              <p className="vi-tools-caution">Preços fictícios, sem dinheiro real ou recomendação.</p>
              <a className="vi-tools-button" href="/ferramentas/laboratorio-de-trade">Abrir laboratório <span aria-hidden="true">→</span></a>
            </article>}
          </div>
        </section>
        <section className="vi-tools-wrap vi-tools-section vi-tools-bottom" aria-labelledby="vi-tool-questions">
          <div>
            <FaqEditorialHeading art="lobo">
              <h2 id="vi-tool-questions">{c.faqTitle}</h2>
            </FaqEditorialHeading>
            {c.faq.map(([q, a]) => <details key={q} className="vi-tools-panel"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
          <aside className="vi-tools-panel vi-tools-note"><FinanceCardMark kind="time" className="vi-tools-icon mb-3" /><h3>{c.events}</h3><p>{c.eventsText}</p>{path("/eventos") && <a className="vi-tools-button" href={path("/eventos")!}>{c.events} <span aria-hidden="true">→</span></a>}</aside>
        </section>
      </main>
      <div dir={isRtlLocale(locale) ? "rtl" : "ltr"}><SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} /></div>
    </>
  );
}
