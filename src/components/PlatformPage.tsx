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

export function PlatformPage({ pageLocale, slug }: { pageLocale: Locale; slug: string }) {
  const locale = pageLocale;
  const t = translations[locale] ?? translations.en;
  const content = getPlatformContent(locale, slug);
  const labels = getPlatformLabels(locale);
  const { copy, copyLocale } = getPlatformEditorial(locale);
  if (!content) return null;

  const editorial = copy.cards[content.slug];
  const isMt5 = content.slug === "metatrader-5";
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
          <ol role="list" className={s.grid + " " + s.steps}>
            {editorial.steps.map((step) => <li className={s.callout} key={step}>{step}</li>)}
          </ol>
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
