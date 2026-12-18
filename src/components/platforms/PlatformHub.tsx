"use client";

import Image from "next/image";
import { FinanceCardMark } from "../FinanceCardVisual";
import { SiteChrome, SupportFooter, useSiteLocale } from "../SiteSections";
import { getPlatformContent, getPlatformLabels, getPlatformPath, platformSlugs } from "../../data/platformContent";
import { isRtlLocale, localeToHtmlLang } from "../../i18n";
import { verifiedLocalizedPath } from "../../i18n/routing";
import { getPlatformEditorial } from "./platformEditorial";
import s from "./platformEditorial.module.css";

export function PlatformHub() {
  const { locale, t, changeLocale } = useSiteLocale();
  const { copy, copyLocale } = getPlatformEditorial(locale);
  const toolsPath = verifiedLocalizedPath("/ferramentas", locale);
  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main lang={localeToHtmlLang(locale)} dir={isRtlLocale(locale) ? "rtl" : "ltr"} className={s.page}>
        <section className={s.hero}>
          <div className={s.wrap + " " + s.heroGrid}>
            <div lang={localeToHtmlLang(copyLocale)} dir="ltr">
              <p className={s.kicker} lang={localeToHtmlLang(locale)}>{getPlatformLabels(locale).eyebrow} · Varejo Investidor</p>
              <h1 className={s.headline}>{copy.heading}</h1>
              <p className={s.lead}>{copy.intro}</p>
              <div className={s.actions}>
                <a className={s.button} href="#comparar">{copy.compare}</a>
                {toolsPath ? <a className={s.secondary} href={toolsPath}>{copy.tools}</a> : null}
              </div>
            </div>
            <Image className={s.art} src="/banners/artes/lobo-harpia-v2-dark.webp" width={1080} height={720} sizes="(min-width: 780px) 416px, 90vw" alt="" priority />
          </div>
        </section>
        <section id="comparar" aria-labelledby="comparar-plataformas" className={[s.wrap, s.section, s.anchor].join(" ")} lang={localeToHtmlLang(copyLocale)} dir="ltr">
          <h2 id="comparar-plataformas" className={s.heading}>{copy.compare}</h2>
          <div className={s.grid}>
            {platformSlugs.map((slug, i) => {
              const content = getPlatformContent(locale, slug)!;
              const item = copy.cards[slug];
              return (
                <article key={slug} className={s.card}>
                  <p className={s.kicker}>{String(i + 1).padStart(2, "0")} · {item.focus}</p>
                  <div className={`${s.platformLogo} ${s.catalogLogo}`} data-platform-brand={slug}>
                    <Image src={`/brands/platforms/${slug}.png`} alt="" width={360} height={112} unoptimized />
                  </div>
                  <h3 className={s.cardTitle}>{content.label}</h3>
                  <dl className={s.facts}>
                    <div><dt>{copy.best}</dt><dd>{item.use}</dd></div>
                    <div><dt>{copy.limits}</dt><dd>{item.caveat}</dd></div>
                  </dl>
                  <a href={getPlatformPath(locale, slug)} className={s.link} aria-label={copy.guide + ": " + content.label}>{copy.guide} →</a>
                </article>
              );
            })}
          </div>
        </section>
        <section className={s.wrap + " " + s.section} lang={localeToHtmlLang(copyLocale)} dir="ltr">
          <div className={s.callout}>
            <h2 className={`${s.heading} ${s.markedTitle}`}><FinanceCardMark kind="lots" className={s.financeMark} /><span>{copy.tools}</span></h2>
            <p className={s.copy}>{copy.toolIntro}</p>
            {toolsPath ? <a href={toolsPath} className={s.link}>{copy.tools} →</a> : null}
          </div>
        </section>
      </main>
      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </>
  );
}
