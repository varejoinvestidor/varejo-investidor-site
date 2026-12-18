"use client";

import { useId, useState } from "react";
import { limitedSignalsCopy, type NativeSignalsLocale } from "../../src/data/signalsPublicRolloutCopy";
import { siteLocaleToWhatsAppLocale, whatsappChannels } from "../../src/data/whatsappChannels";
import { isLimitedWebsitePath } from "../../src/i18n/locales";
import type { translations } from "../../src/i18n";
import type { Locale } from "../../src/i18n";
import { SectionHeader } from "../../src/components/SiteSections";
import "../../src/components/elite/research-faq/research-faq.css";

type Dictionary = (typeof translations)[Locale];

/** Do not use the established-locale EN/PT fallback here. No destination is manufactured. */
export function verifiedNativeLoboHref(locale: NativeSignalsLocale): string | undefined {
  if (!isLimitedWebsitePath("/sinais", locale)) return undefined;
  const channelLocale: string | null = siteLocaleToWhatsAppLocale(locale);
  const exactChannels: Partial<Record<string,{ lobo?: string }>> = whatsappChannels;
  return channelLocale === locale ? exactChannels[channelLocale]?.lobo : undefined;
}

export function NativeSignalExample({ locale, t, brief = false }: { locale: NativeSignalsLocale; t: Dictionary; brief?: boolean }) {
  const c = limitedSignalsCopy[locale];
  const fields = c.sampleTicketLabels;
  const sample = t.signalBlock.example.values;
  const legacy = t.signalExample;
  const details = brief
    ? [[fields[0], "09:42"], [fields[1], "#4169"], [fields[2], sample.asset], [fields[3], sample.direction], [fields[4], sample.entry], [fields[5], sample.target], [fields[6], sample.stop]]
    : [[fields[1], legacy.signal.replace(/^[^:]+:\s*/, "").trim()], [fields[2], legacy.asset.split(" ")[0] ?? "USPX500"], [fields[3], c.shortSale], [fields[4], legacy.asset.match(/[\d.]+$/)?.[0]], [fields[5], legacy.takeProfit], [fields[6], legacy.stopLoss]];
  const ticket = (
    <figure className="rounded-lg border border-gold/30 bg-ink p-5 text-paper shadow-premium">
      <figcaption className="mb-4 font-serif text-xl">{brief ? t.signalBlock.example.title : c.examplesLabel}</figcaption>
      <dl className="grid gap-3 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label} className="rounded border border-paper/15 p-3">
            <dt className="text-xs font-semibold text-gold">{label}</dt>
            <dd className="mt-1"><bdi>{value}</bdi></dd>
          </div>
        ))}
      </dl>
      {!brief && <p className="mt-4 text-sm"><strong>{legacy.analysisTitle}:</strong> {legacy.analysis}</p>}
      <p className="mt-3 text-sm">{c.exampleNote}</p>
    </figure>
  );
  if (brief) return ticket;
  return <section className="signal-example-box border-y border-ink/[0.08] bg-white px-5 py-16"><div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2"><SectionHeader eyebrow={legacy.eyebrow} title={legacy.title} text={legacy.text} />{ticket}</div></section>;
}

export function NativeResearchFaq({ locale }: { locale: NativeSignalsLocale }) {
  const c = limitedSignalsCopy[locale];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const id = useId();
  const term = query.trim().toLocaleLowerCase(locale);
  const items = c.faq.filter((q) => (category === "all" || q.category === category) &&
    (!term || (q.q + " " + q.a).toLocaleLowerCase(locale).includes(term)));
  return <section id="elite-faq" aria-labelledby={id} className="research-faq" lang={locale}>
    <div className="research-faq-wrap">
      <h2 id={id} className="font-serif text-4xl">{c.faqTitle}</h2><p className="my-4">{c.faqIntro}</p>
      <div className="my-6 flex flex-wrap gap-4">
        <label className="grid gap-2">{c.faqSearch}<input type="search" className="border border-ink/30 bg-paper p-3 text-ink" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label className="grid gap-2">{c.faqAll}<select className="border border-ink/30 bg-paper p-3 text-ink" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">{c.faqAll}</option>{Object.entries(c.faqCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
      </div>
      {items.length ? items.map((q) => <details key={q.slug} id={"elite-faq-" + q.slug} className="research-faq-item"><summary>{q.q}</summary><p>{q.a}</p></details>) : <p role="status">{c.faqNoMatch}</p>}
    </div>
  </section>;
}
