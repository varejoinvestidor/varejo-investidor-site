"use client";

import { SelectEditorialArt } from "./SelectEditorialArt";
import { FaqEditorialHeading } from "../FaqEditorialArt";
import { serializeJsonLd } from "../../security/serializeJsonLd";
import { createContext, useContext, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { SELECT_FAQ_CATEGORIES, type SelectFaqCategoryId, type SelectFaqItem } from "../../select/faq/catalog";
import { selectFaqChrome } from "../../select/faq/chrome";
import { selectFaqBaseItems, selectFaqItems } from "../../select/faq/resolve";
import { trackVarejoClick } from "../SiteSections";

const ICONS: Record<string, string> = {
  mark: "M4 12h16M12 4v16",
  vault: "M5 8h14v10H5zM8 8V6a4 4 0 0 1 8 0v2",
  layers: "M4 8l8-4 8 4-8 4-8-4zm0 4l8 4 8-4",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z",
  balance: "M12 4v16M7 8h10M8 8l-3 5h6L8 8zm8 0l-3 5h6l-3-5z",
  report: "M7 4h8l3 3v13H7zM10 12h6M10 16h6",
  scale: "M12 4v16M6 20h12M7 8l-3 6h6L7 8zm10 0l-3 6h6l-3-6z",
  globe: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c2 2.2 3 5 3 8s-1 5.8-3 8c-2-2.2-3-5-3-8s1-5.8 3-8z",
};

function postEvent(body: Record<string, string>) {
  const payload = JSON.stringify(body);
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/select/faq-event", new Blob([payload], { type: "application/json" }));
    return;
  }
  void fetch("/api/select/faq-event", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true });
}

const InitialSelectFaq = createContext<SelectFaqItem[] | null>(null);

export function SelectFaqInitialProvider({ items, children }: { items: SelectFaqItem[] | null; children: ReactNode }) {
  return <InitialSelectFaq.Provider value={items}>{children}</InitialSelectFaq.Provider>;
}

export function SelectFaq({ locale, contactUrl }: { locale: string; contactUrl: string }) {
  const initialItems = useContext(InitialSelectFaq);
  const chrome = selectFaqChrome(locale);
  const base = useMemo(() => initialItems ?? selectFaqBaseItems(locale).items, [locale, initialItems]);
  const [items, setItems] = useState(base);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SelectFaqCategoryId | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const searchId = useId();
  const categories = new Set(items.map((item) => item.category)).size;

  useEffect(() => setItems(base), [base]);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/select/faq?locale=${encodeURIComponent(locale)}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then(async (data: { items?: SelectFaqItem[] } | null) => {
        if (controller.signal.aborted) return;
        const next = data?.items?.length ? data.items : (await selectFaqItems(locale)).items;
        if (!controller.signal.aborted) setItems(next);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [locale]);

  useEffect(() => {
    const apply = () => {
      const slug = window.location.hash.replace("#", "");
      const match = items.find((item) => item.slug === slug);
      if (!match) return;
      setCategory("all");
      setOpen(slug);
      document.getElementById(slug)?.scrollIntoView({ block: "center" });
      postEvent({ kind: "open", slug, locale, category: match.category });
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [items, locale]);

  useEffect(() => {
    postEvent({ kind: "view", locale });
  }, [locale]);

  const normalized = query.trim().toLocaleLowerCase();
  const filtered = items.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    if (!normalized) return true;
    const label = chrome.categories[item.category] ?? "";
    return `${item.q} ${item.a} ${label}`.toLocaleLowerCase().includes(normalized);
  });
  const priorities = category === "all" && !normalized ? filtered.filter((item) => item.priority) : [];
  const list = priorities.length ? filtered.filter((item) => !item.priority) : filtered;

  function toggle(item: SelectFaqItem) {
    setOpen((current) => {
      const next = current === item.slug ? null : item.slug;
      if (next) {
        history.replaceState(null, "", `#${item.slug}`);
        postEvent({ kind: "open", slug: item.slug, locale, category: item.category });
        trackVarejoClick("select_faq_open", { locale, slug: item.slug });
      }
      return next;
    });
  }

  return (
    <section id="perguntas-frequentes" className="private-faq border-y border-white/10 bg-[#070807] px-5 py-16 text-[#f4f1ea] md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <FaqEditorialHeading art="select">
          <p className="private-faq-accent text-[11px] font-bold uppercase tracking-[0.22em] text-[#3dce8a]">{chrome.kicker}</p>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.05] md:text-5xl">{chrome.title}</h2>
          <p className="mt-4 max-w-3xl font-serif text-2xl leading-snug text-white/80">{chrome.subtitle}</p>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/65">{chrome.description}</p>
        </FaqEditorialHeading>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm text-white/75">
          {chrome.indicators.map((item) => (
            <li key={item} className="border border-white/10 px-3 py-2">{item.replace("{n}", String(items.length)).replace("{c}", String(categories))}</li>
          ))}
        </ul>
        <label htmlFor={searchId} className="mt-8 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">{chrome.search}</label>
        <input id={searchId} value={query} onChange={(event) => setQuery(event.target.value)} onBlur={() => {
          const term = query.trim();
          if (term.length < 2) return;
          const hits = items.some((item) => `${item.q} ${item.a}`.toLocaleLowerCase().includes(term.toLocaleLowerCase()));
          postEvent({ kind: hits ? "search" : "search_empty", locale, query: term });
        }} className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm outline-none focus-visible:border-[#3dce8a]" />
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={chrome.title}>
          <Filter active={category === "all"} onClick={() => setCategory("all")}>{chrome.all}</Filter>
          {SELECT_FAQ_CATEGORIES.map((item) => (
            <Filter key={item.id} active={category === item.id} onClick={() => { setCategory(item.id); postEvent({ kind: "category", locale, category: item.id }); }}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[#3dce8a]" fill="none" strokeWidth="1.6"><path d={ICONS[item.icon]} /></svg>
              <span className="whitespace-nowrap">{chrome.categories[item.id]}</span>
            </Filter>
          ))}
        </div>
        <p className="mt-4 text-xs uppercase tracking-[0.16em] text-white/45" aria-live="polite">{chrome.count.replace("{n}", String(filtered.length))}</p>
        {priorities.length ? (
          <div className="mt-6">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3dce8a]">{chrome.priority}</h3>
            <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
              {priorities.map((item) => <Row key={item.slug} item={item} open={open === item.slug} label={chrome.categories[item.category]} shareLabel={chrome.share} copied={copied === item.slug} onToggle={() => toggle(item)} onShare={() => share(item.slug, setCopied)} />)}
            </ul>
          </div>
        ) : null}
        {filtered.length === 0 ? <p className="mt-8 text-sm leading-7 text-white/70">{chrome.empty}</p> : null}
        <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
          {list.map((item) => <Row key={item.slug} item={item} open={open === item.slug} label={chrome.categories[item.category]} shareLabel={chrome.share} copied={copied === item.slug} onToggle={() => toggle(item)} onShare={() => share(item.slug, setCopied)} />)}
        </ul>
        <div className="mt-12 border border-white/10 p-6 md:p-8">
          <h3 className="max-w-3xl font-serif text-3xl leading-tight md:text-4xl">{chrome.ctaTitle}</h3>
          <div className="mt-5">
            <SelectEditorialArt kind="objectives" size="feature" />
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/70">{chrome.ctaText}</p>
          <p className="mt-5 border-l border-[#3dce8a] pl-4 font-serif text-xl leading-snug">{chrome.ctaLine}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={contactUrl} target="_blank" rel="noopener noreferrer" onClick={() => { trackVarejoClick("select_faq_conversation_click", { locale }); postEvent({ kind: "cta_primary", locale }); }} className="inline-flex min-h-12 items-center justify-center bg-[#0f8f56] px-5 text-center text-xs font-bold uppercase tracking-[0.14em] text-white">{chrome.ctaPrimary}</a>
            <a href="#estrutura-select" onClick={() => { trackVarejoClick("select_faq_structure_click", { locale }); postEvent({ kind: "cta_secondary", locale }); }} className="inline-flex min-h-12 items-center justify-center border border-white/20 px-5 text-center text-xs font-bold uppercase tracking-[0.14em]">{chrome.ctaSecondary}</a>
          </div>
        </div>
        <p className="mt-6 text-xs leading-6 text-white/45">{chrome.disclaimer}</p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) }) }} />
    </section>
  );
}

async function share(slug: string, setCopied: (value: string) => void) {
  const url = `${window.location.origin}${window.location.pathname}#${slug}`;
  try {
    await navigator.clipboard.writeText(url);
    setCopied(slug);
  } catch {
    setCopied("");
  }
}

function Filter({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick} className={`inline-flex shrink-0 items-center gap-2 border px-3 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dce8a] ${active ? "border-[#3dce8a] text-white" : "border-white/10 text-white/70"}`}>
      {children}
    </button>
  );
}

function Row({ item, open, label, shareLabel, copied, onToggle, onShare }: { item: SelectFaqItem; open: boolean; label: string; shareLabel: string; copied: boolean; onToggle: () => void; onShare: () => void }) {
  const panelId = `select-faq-${item.slug}`;
  return (
    <li id={item.slug} className="py-1">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle} className="flex w-full items-start justify-between gap-4 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dce8a]">
          <span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-white/40">{label}</span>
            <span className="mt-1 block font-serif text-xl leading-snug">{item.q}</span>
          </span>
          <span aria-hidden="true" className="pt-1 text-[#3dce8a]">{open ? "-" : "+"}</span>
        </button>
      </h3>
      <div id={panelId} role="region" hidden={!open}>
        {open ? (
          <div className="pb-5">
            <p className="max-w-3xl text-sm leading-7 text-white/75">{item.a}</p>
            <button type="button" onClick={onShare} className="mt-3 text-[11px] uppercase tracking-[0.14em] text-[#3dce8a]">{copied ? "OK" : shareLabel}</button>
          </div>
        ) : null}
      </div>
    </li>
  );
}
