"use client";

import Image from "next/image";
import { FinanceCardMark } from "./FinanceCardVisual";
import { FreeChannelCTA, SiteChrome, SupportFooter } from "./SiteSections";
import { getMarketLabel, type MarketSlug } from "../data/marketContent";
import {
  getPlatformContent,
  getPlatformLabels,
  getPlatformPath,
  indexablePlatformLocales,
  platformSlugs,
} from "../data/platformContent";
import { isRtlLocale, isSupportedLocale, localeToHtmlLang, translations, type Locale } from "../i18n";
import { persistLanguageChoice } from "../i18n/languageCatalog";
import { localizedPath } from "../i18n/routing";
import { getPlatformEditorial, platformHubPath, platformSources } from "./platforms/platformEditorial";
import { CTraderDownloads } from "./platforms/CTraderDownloads";
import { getCTraderDownloads } from "./platforms/ctraderDownloadCopy";
import s from "./platforms/platformEditorial.module.css";

const relatedMarkets: MarketSlug[] = ["forex", "ouro", "petroleo", "commodities"];

const mt5TutorialPt = [
  {
    title: "Instale o app e comece em demonstração",
    text: "Baixe o MetaTrader 5 pela página oficial. Para aprender a navegar, use uma conta demo de uma corretora compatível com MT5. O saldo é virtual: não é preciso depositar para fazer o exercício.",
  },
  {
    title: "Conecte a conta e encontre o ativo",
    text: "No gerenciador de contas, escolha adicionar uma conta, busque o servidor demo informado pela corretora e entre com o número da conta e a senha de negociação. Em Cotações, use o botão de adicionar símbolos e pesquise, por exemplo, EUR/USD ou WTI. O nome pode variar conforme a corretora.",
  },
  {
    title: "Ajuste o gráfico e adicione o Ichimoku",
    text: "Abra o gráfico do ativo e escolha o período na barra do gráfico ou no menu de contexto. Em H4, por exemplo, cada vela representa quatro horas. Em Indicadores, procure Ichimoku Kinko Hyo e comece com os parâmetros padrão para conhecer a leitura do indicador.",
  },
  {
    title: "Simule uma ordem e consulte o histórico",
    text: "Ainda na conta demo, abra Nova ordem pelo gráfico ou pelas cotações. Confira o ativo e o volume mínimo nas especificações do símbolo; 0,01 lote é apenas um exemplo. Defina Stop Loss e Take Profit se o tipo de ordem permitir, escolha Compra ou Venda e acompanhe a operação em Negociação. Depois de encerrá-la na demo, confira o resultado no Histórico.",
  },
] as const;

export function PlatformPage({ pageLocale, slug }: { pageLocale: Locale; slug: string }) {
  const locale = pageLocale;
  const t = translations[locale] ?? translations.en;
  const content = getPlatformContent(locale, slug);
  const labels = getPlatformLabels(locale);
  const { copy, copyLocale } = getPlatformEditorial(locale);
  if (!content) return null;

  const editorial = copy.cards[content.slug];
  const isMt5 = content.slug === "metatrader-5";
  const showMt5Tutorial = isMt5 && locale === "pt";
  const detailLocale = indexablePlatformLocales.some((item) => item === locale) ? locale : "en";
  const copyDir = "ltr";
  const editorLang = localeToHtmlLang(copyLocale);
  const nativeLang = localeToHtmlLang(locale);
  const platform = content.slug;

  function changeLocale(nextLocale: Locale) {
    if (!isSupportedLocale(nextLocale)) return;
    persistLanguageChoice(nextLocale);
    const target = getPlatformPath(nextLocale, platform);
    if (window.location.pathname !== target) window.location.assign(target + window.location.hash);
  }

  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main className={s.page} lang={nativeLang} dir={isRtlLocale(locale) ? "rtl" : "ltr"}>
        <section className={s.hero}>
          <div className={s.wrap + " " + s.heroGrid}>
            <div>
              <a className={s.link} href={platformHubPath(locale)}>‹ {labels.eyebrow}</a>
              <div className={s.platformLogo} data-platform-brand={platform}>
                <Image src={`/brands/platforms/${platform}.png`} alt="" width={360} height={112} unoptimized />
              </div>
              <h1 className={s.headline}>{content.label}</h1>
              <p className={s.lead} lang={isMt5 ? localeToHtmlLang(detailLocale) : editorLang}>
                {isMt5 ? content.subtitle : editorial.use}
              </p>
              <div className={s.actions}>
                {content.slug === "ctrader" ? <a className={s.button} href="#downloads-ctrader" lang={nativeLang}>{getCTraderDownloads(locale).copy.title}</a> : <a className={s.button} href={platformSources[content.slug]} target="_blank" rel="noopener noreferrer" lang={editorLang}>{copy.sources} ↗</a>}
                <a className={s.secondary} href="#roteiro" lang={editorLang}>{copy.demo}</a>
              </div>
            </div>
            <div className={s.platformMedia}>
              <figure className={s.platformScene} data-platform-illustration={platform}>
                <Image src={`/banners/platforms/${platform}.webp`} alt="" width={690} height={460}
                  sizes="(min-width: 1000px) 480px, (min-width: 780px) 42vw, 94vw" unoptimized />
              </figure>
              <aside className={s.callout} lang={editorLang} dir={copyDir}>
                <p className={s.kicker}>{editorial.focus}</p>
                <dl className={s.facts}>
                  <div><dt>{copy.best}</dt><dd>{editorial.use}</dd></div>
                  <div><dt>{copy.limits}</dt><dd>{editorial.caveat}</dd></div>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        {content.slug === "ctrader" && <CTraderDownloads locale={locale} />}

        <section id="roteiro" aria-labelledby="plataforma-roteiro" className={[s.wrap, s.section, s.anchor].join(" ")} lang={editorLang} dir={copyDir}>
          <h2 id="plataforma-roteiro" className={`${s.heading} ${s.markedTitle}`}><FinanceCardMark kind="lots" className={s.financeMark} /><span>{copy.demo}</span></h2>
          {showMt5Tutorial && (
            <p className={s.copy + " " + s.blockIntro}>Passo a passo no celular: da instalação à primeira ordem simulada.</p>
          )}
          <ol role="list" className={s.grid + " " + s.steps}>
            {showMt5Tutorial
              ? mt5TutorialPt.map(({ title, text }) => (
                  <li className={s.callout} key={title}>
                    <div>
                      <h3 className={s.cardTitle}>{title}</h3>
                      <p className={s.copy}>{text}</p>
                    </div>
                  </li>
                ))
              : editorial.steps.map((step) => <li className={s.callout} key={step}>{step}</li>)}
          </ol>
          {showMt5Tutorial && (
            <div className={s.actions}>
              <a className={s.secondary} href="https://www.metatrader5.com/pt/download" target="_blank" rel="noopener noreferrer">Download oficial do MT5 ↗</a>
              <a className={s.secondary} href="https://www.metatrader5.com/en/terminal/help/startworking" target="_blank" rel="noopener noreferrer">Ajuda oficial do MetaTrader 5 ↗</a>
            </div>
          )}
          <p className={s.copy + " mt-4"}>{copy.risk}</p>
        </section>

        {isMt5 && (
          <section aria-label={content.label} className={[s.wrap, s.section, s.rule].join(" ")} lang={localeToHtmlLang(detailLocale)} dir={isRtlLocale(detailLocale) ? "rtl" : "ltr"}>
            <p className={s.copy + " " + s.blockIntro}>{content.intro}</p>
            <div className={s.grid}>
              {content.sections.map((section, index) => (
                <article key={section.title} className={s.card}>
                  <h2 className={`${s.cardTitle} ${s.markedTitle}`}><FinanceCardMark kind={(["volume", "liquidity", "risk"] as const)[index] ?? "world"} className={s.financeMark} /><span>{section.title}</span></h2>
                  <p className={s.copy}>{section.text}</p>
                  <ul className={s.tags}>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </article>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="plataforma-proximos" className={[s.wrap, s.section, s.rule].join(" ")}>
          <h2 id="plataforma-proximos" className={`${s.heading} ${s.markedTitle}`}><FinanceCardMark kind="world" className={s.financeMark} /><span>{labels.related}</span></h2>
          <div className={s.links}>
            {relatedMarkets.map((market) => (
              <a key={market} href={localizedPath("/" + market, locale)} className={s.secondary}>{getMarketLabel(market, locale)}</a>
            ))}
          </div>
          <div className={s.actions}>
            <a href={content.ctaHref} target="_blank" rel="noopener noreferrer" className={s.button}>{content.ctaLabel} ↗</a>
            <a href={labels.articlesHref} className={s.secondary}>{labels.articles}</a>
            <a href={localizedPath("/ferramentas", locale)} lang={editorLang} className={s.secondary}>{copy.tools}</a>
            {platformSlugs.filter((item) => item !== content.slug).map((item) => (
              <a key={item} href={getPlatformPath(locale, item)} className={s.secondary}>{getPlatformContent(locale, item)?.label}</a>
            ))}
          </div>
        </section>
        <section className={s.wrap + " " + s.section}><FreeChannelCTA t={t} /></section>
      </main>
      <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
    </>
  );
}
