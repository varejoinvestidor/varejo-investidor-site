"use client";

import { localizedPartnersCopy } from "./localizedPartnersCopy";
import { FaqEditorialHeading } from "../FaqEditorialArt";
import { useEffect, useMemo, useState } from "react";
import { ISO_COUNTRIES } from "../../careers/iso3166";
import { equityIllustration, splitCommercial } from "../../partners/split";

const CURRENCIES = Array.from(new Set(ISO_COUNTRIES.map((country) => country.currency))).sort();

function currencyFromCookie() {
  if (typeof document === "undefined") return "BRL";
  const match = document.cookie.match(/(?:^|; )varejo_geo_country=([^;]+)/);
  const code = decodeURIComponent(match?.[1] ?? "").toUpperCase();
  return ISO_COUNTRIES.find((country) => country.code === code)?.currency || "BRL";
}

function money(value: number, currency: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale === "pt" ? "pt-BR" : locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  } catch {
    return `${currency} ${Math.round(value)}`;
  }
}

export function CommercialDonut({ affiliate, leader, house }: { affiliate: number; leader: number; house: number }) {
  const gradient = `conic-gradient(#0f8f56 0 ${affiliate}%, #d7ddd8 ${affiliate}% ${affiliate + leader}%, #1c1c1c ${affiliate + leader}% 100%)`;
  return (
    <div data-partner-donut="" className="mx-auto grid aspect-square w-[min(100%,13rem)] place-items-center rounded-full" style={{ background: gradient }} aria-hidden>
      <div className="grid aspect-square w-[54%] place-items-center rounded-full bg-ink text-center text-xs text-paper">100%</div>
    </div>
  );
}

export function CommercialSimulator({
  locale,
  affiliate,
  leader,
  house,
  title,
  disclaimer,
}: {
  locale: string;
  affiliate: number;
  leader: number;
  house: number;
  title: string;
  disclaimer: string;
}) {
  const copy = locale === "uk" || locale === "ms" ? localizedPartnersCopy[locale] : null;
  const [currency, setCurrency] = useState("BRL");
  useEffect(() => setCurrency(currencyFromCookie()), []);
  const [mode, setMode] = useState<"total" | "clients">("total");
  const [revenue, setRevenue] = useState(10000);
  const [clients, setClients] = useState(10);
  const [average, setAverage] = useState(1000);
  const gross = mode === "total" ? revenue : clients * average;
  const result = useMemo(() => splitCommercial(gross, { affiliate, leader, house }), [gross, affiliate, leader, house]);
  const show = (value: number) => money(value, currency, locale);
  return (
    <div className="mt-8 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 border border-white/10 p-4 sm:p-5 lg:grid-cols-2">
      <form className="grid min-w-0 gap-3" onSubmit={(event) => event.preventDefault()}>
        <h3 className="font-serif text-2xl">{title}</h3>
        <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.currency ?? "Moeda"}>
          {CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
        <select aria-label={copy?.mode} value={mode} onChange={(event) => setMode(event.target.value as "total" | "clients")} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2">
          <option value="total">{copy?.total ?? "Receita total"}</option>
          <option value="clients">{copy?.clientsValue ?? "Clientes × valor médio"}</option>
        </select>
        {mode === "total" ? (
          <input type="number" min={0} value={revenue} onChange={(event) => setRevenue(Number(event.target.value))} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.eligible ?? "Receita mensal elegível"} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} value={clients} onChange={(event) => setClients(Number(event.target.value))} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.clients ?? "Clientes"} />
            <input type="number" min={0} value={average} onChange={(event) => setAverage(Number(event.target.value))} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.average ?? "Valor médio"} />
          </div>
        )}
      </form>
      <dl className="grid gap-2 text-sm">
        <Row label={copy?.gross ?? "Receita comercial"} value={show(result.gross)} />
        <Row label={`${copy?.affiliate ?? "Afiliado"} ${affiliate}%`} value={show(result.affiliate)} />
        <Row label={`${copy?.leader ?? "Líder"} ${leader}%`} value={show(result.leader)} />
        <Row label={`Varejo Investidor ${house}%`} value={show(result.house)} />
        <Row label={copy?.monthly ?? "Projeção mensal"} value={show(result.monthly)} />
        <Row label={copy?.annual ?? "Projeção anual"} value={show(result.annual)} />
        <p className="text-xs leading-6 text-paper/50">{disclaimer}</p>
      </dl>
    </div>
  );
}

export function EquitySimulator({ locale, equity, enabled }: { locale: string; equity: number; enabled: boolean }) {
  const copy = locale === "uk" || locale === "ms" ? localizedPartnersCopy[locale] : null;
  const [valuation, setValuation] = useState(100_000_000);
  const [individual, setIndividual] = useState(5);
  const [currency, setCurrency] = useState("BRL");
  if (!enabled) return null;
  const result = equityIllustration(valuation, individual, equity);
  const show = (value: number) => money(value, currency, locale);
  return (
    <div className="mt-8 border border-white/10 p-5">
      <h3 className="font-serif text-2xl">{copy?.equitySim ?? "Compreenda a arquitetura da participação societária."}</h3>
      <p className="mt-2 text-xs leading-6 text-paper/50">{copy?.equityHypo ?? "Valores hipotéticos. Não são avaliação atual, preço de aquisição, retorno ou liquidez."}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.currency ?? "Moeda"}>
          {CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
        <input type="number" min={0} value={valuation} onChange={(event) => setValuation(Number(event.target.value))} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.valuation ?? "Valuation hipotético"} />
        <input type="number" min={0} max={100} value={individual} onChange={(event) => setIndividual(Number(event.target.value))} className="min-h-11 w-full min-w-0 border border-white/15 bg-transparent px-3 py-2" aria-label={copy?.personal ?? "Participação individual hipotética"} />
      </div>
      <dl className="mt-4 grid gap-2 text-sm">
        <Row label={`${copy?.company ?? "Sociedade independente"} ${equity}%`} value={show(result.companyValue)} />
        <Row label={copy?.indirect ?? "Participação indireta"} value={`${result.indirectPercent.toLocaleString(locale === "pt" ? "pt-BR" : locale, { maximumFractionDigits: 2 })}%`} />
        <Row label={copy?.proportional ?? "Valor patrimonial proporcional hipotético"} value={show(result.personalValue)} />
      </dl>
    </div>
  );
}

export function PartnerFaq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="border-t border-white/10 px-5 py-16 md:px-8">
      <div className="mx-auto max-w-3xl">
        <FaqEditorialHeading art="trio">
          <h2 className="font-serif text-4xl">{title}</h2>
        </FaqEditorialHeading>
        <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {items.map((item) => (
            <details key={item.q} className="py-4">
              <summary className="cursor-pointer font-serif text-xl">{item.q}</summary>
              <p className="mt-3 text-sm leading-7 text-paper/70">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-1 border-b border-white/10 py-2 [overflow-wrap:anywhere]">
      <dt className="text-paper/60">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function exampleRows(locale: string, affiliate: number, leader: number, house: number) {
  const currency = locale === "pt" ? "BRL" : "BRL";
  return [1000, 10000, 100000, 1000000].map((gross) => {
    const split = splitCommercial(gross, { affiliate, leader, house });
    return { gross: money(split.gross, currency, locale), affiliate: money(split.affiliate, currency, locale), leader: money(split.leader, currency, locale), house: money(split.house, currency, locale) };
  });
}
