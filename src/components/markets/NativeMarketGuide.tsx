"use client";

import dynamic from "next/dynamic";
import { isVerifiedWebsiteLocaleRoute } from "../../i18n/websiteLocaleRoutes";
import type { MarketAtlasSlug } from "./MarketWorldAtlas";
import { getLocalMarketReading } from "../../data/marketReadCasesUkMs";
import { getMarketLabel } from "../../data/marketContent";
import { marketGuides, marketGuideUi, nativeMarketSlugs, type NativeMarketLocale, type NativeMarketSlug } from "../../data/marketUkMsCopy";
import { useSiteLocale, SiteChrome, SupportFooter } from "../SiteSections";
import { FinanceCardMark } from "../FinanceCardVisual";

const CommodityReadingPanel = dynamic(() => import("../InstitutionalMarketSections").then((module) => module.CommodityReadingPanel));
const FiiScenarioGallery = dynamic(() => import("./FiiPageNavigation").then((module) => module.FiiScenarioGallery));
const ForexSessionAtlas = dynamic(() => import("../forex/ForexSessionAtlas").then((module) => module.ForexSessionAtlas));
const MarketWorldAtlas = dynamic(() => import("./MarketWorldAtlas"));
const atlasSlugs = new Set<string>(["etfs", "cripto", "petroleo", "commodities", "fundos-imobiliarios"]);
function hasWorldAtlas(slug: NativeMarketSlug): slug is MarketAtlasSlug {
  return atlasSlugs.has(slug);
}

export function NativeMarketGuide({ slug, locale }: { slug: NativeMarketSlug; locale: NativeMarketLocale }) {
  const { t, changeLocale } = useSiteLocale();
  const content = marketGuides[locale][slug];
  const copy = marketGuideUi[locale];
  const title = getMarketLabel(slug, locale);
  const readingCase = getLocalMarketReading(locale, slug);
  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main lang={locale} className="min-h-screen bg-paper text-ink" data-native-market-guide={slug}>
        <header className="page-hero relative px-5 pb-12 pt-28 md:px-8 md:pb-16 md:pt-36">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-bold">{copy.library}</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight md:text-7xl">{title}</h1>
            <p className="mt-4 max-w-3xl text-xl leading-relaxed">{content.subtitle}</p>
            <nav className="mt-8 flex flex-wrap gap-2" aria-label={copy.select}>
              {nativeMarketSlugs.filter((market) => isVerifiedWebsiteLocaleRoute(locale, `/${market}`)).map((market) => (
                <a key={market} href={`/${locale}/${market}`} aria-current={market === slug ? "page" : undefined}
                  className={`min-h-11 border px-4 py-3 text-sm font-semibold ${market === slug ? "border-gold" : "border-current/20"}`}>
                  {getMarketLabel(market, locale)}
                </a>
              ))}
            </nav>
          </div>
        </header>
        <div className="mx-auto max-w-7xl space-y-8 px-5 pb-16 md:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            {[{ title: copy.what, text: content.definition, mark: "research" }, { title: copy.how, text: content.mechanism, mark: "capital" }].map(({title: heading, text, mark}) => (
              <section key={heading} className="border border-current/20 p-6 md:p-8">
                <FinanceCardMark kind={mark === "research" ? "research" : "capital"} />
                <h2 className="mt-4 font-serif text-3xl">{heading}</h2>
                <p className="mt-3 leading-relaxed">{text}</p>
              </section>
            ))}
          </div>
          <section className="border border-current/20 p-6 md:p-8">
            <h2 className="font-serif text-3xl">{copy.risks}</h2>
            <ul className="mt-4 list-disc space-y-2 pl-6">{content.risks.map((risk) => <li key={risk}>{risk}</li>)}</ul>
          </section>
          <section>
            <h2 className="font-serif text-3xl">{copy.levels}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {content.levels.map((text,i) => (
                <article key={text} className="border border-current/20 p-6">
                  <h3 className="font-serif text-2xl">{(["Formiga", "Lobo", "Harpia"] as const)[i]}</h3>
                  <p className="mt-3 leading-relaxed">{text}</p>
                </article>
              ))}
            </div>
          </section>
          <section>
            <h2 className="font-serif text-3xl">{copy.faq}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {content.faq.map(([question, answer]) => (
                <details key={question} className="border border-current/20 p-5">
                  <summary className="cursor-pointer font-semibold">{question}</summary>
                  <p className="mt-3 leading-relaxed">{answer}</p>
                </details>
              ))}
            </div>
          </section>
          {readingCase && <CommodityReadingPanel content={readingCase} />}
          {slug === "forex" && <ForexSessionAtlas lang={locale} />}
          {hasWorldAtlas(slug) && <MarketWorldAtlas key={slug} slug={slug} lang={locale} />}
          {slug === "fundos-imobiliarios" && <FiiScenarioGallery locale={locale} />}
          <section className="border-t border-current/20 pt-7">
            <h2 className="font-serif text-2xl">{copy.further}</h2>
            <a href={`/${locale}/artigos`} className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4">{copy.articles}</a>
            <p className="mt-3 text-sm">{copy.educational}</p>
          </section>
        </div>
        <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
      </main>
    </>
  );
}
