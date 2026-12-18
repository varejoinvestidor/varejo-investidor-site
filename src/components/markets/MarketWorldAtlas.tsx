"use client";

import { useMemo, useState } from "react";
import { GlobalCountryGlobe, type GlobePoint } from "../atlas/GlobalCountryGlobe";
import { FaqEditorialHeading } from "../FaqEditorialArt";
import { marketAtlasInvesting } from "../../data/marketAtlasInvesting";
import { atlasUkMsUi, marketAtlasUkMs } from "../../data/marketAtlasUkMs";
import { isNativeMarketLocale } from "../../data/marketUkMsCopy";
import { marketAtlasCommodities } from "../../data/marketAtlasCommodities";

type Copy = { title: string; intro: string; faq: readonly (readonly [string, string])[] };
type Point = { code: string; name: readonly [string, string]; center: readonly [number, number]; body: readonly [string, string]; href?: string; source?: string };
type Atlas = { pt: Copy; en: Copy; points: readonly Point[] };
const atlas: Record<"etfs" | "cripto" | "petroleo" | "commodities" | "fundos-imobiliarios", Atlas> = {
  ...marketAtlasInvesting,
  ...marketAtlasCommodities,
};
export type MarketAtlasSlug = keyof typeof atlas;
export function isMarketWorldAtlasSlug(slug: string): slug is MarketAtlasSlug {
  return Object.prototype.hasOwnProperty.call(atlas, slug);
}
const maps = Object.fromEntries(Object.entries(atlas).map(([key, value]) => [key, value.points.map((p): GlobePoint => ({
  code: p.code, name: [...p.name], center: [...p.center],
}))])) as Record<MarketAtlasSlug, GlobePoint[]>;
const countryCodes = Object.fromEntries(Object.entries(maps).map(([key, points]) => [key, points.map(p => p.code)])) as Record<MarketAtlasSlug, string[]>;

export default function MarketWorldAtlas({ slug, lang, additionalFaq, legacyFaqAnchor }: {
  slug: MarketAtlasSlug;
  lang: "pt" | "en" | "uk" | "ms";
  additionalFaq?: readonly { question: string; answer: string }[];
  legacyFaqAnchor?: string;
}) {
  const data = atlas[slug];
  const native = isNativeMarketLocale(lang) ? marketAtlasUkMs[lang][slug] : null;
  const copy = native ?? data[lang === "pt" ? "pt" : "en"];
  const ui = isNativeMarketLocale(lang) ? atlasUkMsUi[lang] : null;
  const pointText = native?.points as Readonly<Record<string, readonly [string, string]>> | undefined;
  const pt = lang === "pt";
  const faq = [...(additionalFaq ?? []).map(({ question, answer }) => [question, answer] as const), ...copy.faq];
  const [selectedCode, setSelectedCode] = useState(data.points[0].code);
  const selected = data.points.find(p => p.code === selectedCode) ?? data.points[0];
  const index = pt ? 0 : 1;
  const points = useMemo(() => pointText ? maps[slug].map((point): GlobePoint => ({
    ...point, name: [pointText[point.code][0], pointText[point.code][0]],
  })) : maps[slug], [pointText, slug]);
  return (
    <div lang={pt ? "pt-BR" : lang} dir="ltr">
      <section id="atlas-do-mercado" className="scroll-mt-24 px-4 py-12 md:px-8 md:py-16" aria-labelledby="market-world-atlas-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold">{ui?.kicker ?? (pt ? "Atlas interativo · Varejo Investidor" : "Interactive atlas · Varejo Investidor")}</p>
          <h2 id="market-world-atlas-title" className="mt-3 max-w-4xl font-serif text-4xl tracking-tight md:text-6xl">{copy.title}</h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-paper/85">{copy.intro}</p>
          <div className="mt-7 grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <GlobalCountryGlobe country={selected.code} onCountryChange={setSelectedCode} availableCodes={countryCodes[slug]} points={points} lang={lang} />
            <div className="min-w-0 space-y-4">
              <article className="rounded-xl border border-paper/20 bg-white p-5 md:p-7" aria-live="polite">
                <p className="text-xs font-bold uppercase tracking-widest text-gold">{ui?.chosen ?? (pt ? "Ponto selecionado" : "Selected location")}</p>
                <h3 className="mt-2 font-serif text-3xl">{pointText?.[selected.code][0] ?? selected.name[index]}</h3>
                <p className="mt-4 text-base leading-7 text-paper/85">{pointText?.[selected.code][1] ?? selected.body[index]}</p>
                {!native && selected.href && <a href={selected.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center font-semibold underline">{selected.source ?? (pt ? "Consultar a fonte" : "View source")} <span aria-hidden="true">↗</span></a>}
              </article>
              <p className="text-sm leading-6 text-paper/80">{ui?.hint ?? (pt ? "Gire o globo ou selecione um ponto. Os locais ilustram como o mercado funciona; não representam ranking, cotações ou dados em tempo real." : "Rotate the globe or select a location. These examples show how the market works; they are not rankings, quotes or live market data.")}</p>
            </div>
          </div>
        </div>
      </section>
      <section id="atlas-perguntas" className="scroll-mt-24 px-4 pb-12 md:px-8 md:pb-16">
        <div id={legacyFaqAnchor} className="mx-auto max-w-7xl scroll-mt-24">
          <FaqEditorialHeading art="lobo"><h2 className="font-serif text-4xl">{ui?.faq ?? (pt ? "Perguntas frequentes sobre este mercado" : "Frequently asked questions about this market")}</h2></FaqEditorialHeading>
          <div className="mt-5 grid items-start gap-3 lg:grid-cols-2">
            {faq.map(([q,a]) => (
              <details key={q} className="rounded-xl border border-paper/20 bg-white px-5">
                <summary className="min-h-12 cursor-pointer py-4 font-bold">{q}</summary>
                <p className="pb-5 text-sm leading-7 text-paper/85">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
