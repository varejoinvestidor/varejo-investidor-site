"use client";

import { EditorialCardIllustration } from "../EditorialCardIllustration";
import { serializeJsonLd } from "../../security/serializeJsonLd";
import { useEffect, useId, useState, type ReactNode } from "react";
import { PRIVATE_FAQ_CATEGORIES, type PrivateFaqCategoryId, type PrivateFaqItem } from "../../private/faq/catalog";
import { privateFaqChrome } from "../../private/faq/chrome";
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

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[#3dce8a]" fill="none" strokeWidth="1.6">
      <path d={ICONS[name] ?? ICONS.mark} />
    </svg>
  );
}

function postEvent(body: Record<string, string>) {
  const payload = JSON.stringify(body);
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/private/faq-event", new Blob([payload], { type: "application/json" }));
    return;
  }
  void fetch("/api/private/faq-event", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true });
}

export function PrivateFaq(props: { locale: string; contactUrl: string }) {
  return <PublishedPrivateFaq key={props.locale} {...props} />;
}

function PublishedPrivateFaq({ locale, contactUrl }: { locale: string; contactUrl: string }) {
  const chrome = privateFaqChrome(locale);
  const [items, setItems] = useState<PrivateFaqItem[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PrivateFaqCategoryId | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const searchId = useId();

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/private/faq?locale=${encodeURIComponent(locale)}`, { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data: { source?: string; items?: PrivateFaqItem[] } | null) => {
        if (!controller.signal.aborted && data?.source === "database" && Array.isArray(data.items)) {
          setItems(data.items);
        }
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [locale]);

  useEffect(() => {
    const apply = () => {
      const slug = window.location.hash.replace("#", "");
      if (!slug) return;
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
    if (items.length) postEvent({ kind: "view", locale });
  }, [items.length, locale]);

  const normalized = query.trim().toLocaleLowerCase();
  const filtered = items.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    if (!normalized) return true;
    return `${item.q} ${item.a}`.toLocaleLowerCase().includes(normalized);
  });
  const priorities = category === "all" && !normalized ? filtered.filter((item) => item.priority) : [];
  const list = priorities.length ? filtered.filter((item) => !item.priority) : filtered;

  function toggle(item: PrivateFaqItem) {
    setOpen((current) => {
      const next = current === item.slug ? null : item.slug;
      if (next) {
        history.replaceState(null, "", `#${item.slug}`);
        postEvent({ kind: "open", slug: item.slug, locale, category: item.category });
        trackVarejoClick("private_faq_open", { locale, slug: item.slug });
      }
      return next;
    });
  }

  async function share(slug: string) {
    const url = `${window.location.origin}${window.location.pathname}#${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(slug);
    } catch {
      setCopied(null);
    }
  }

  function search(value: string) {
    setQuery(value);
    const term = value.trim();
    if (term.length < 2) return;
    window.setTimeout(() => {
      const hits = items.filter((item) => `${item.q} ${item.a}`.toLocaleLowerCase().includes(term.toLocaleLowerCase()));
      postEvent({ kind: hits.length ? "search" : "search_empty", locale, query: term });
    }, 400);
  }

  // An empty or unavailable authoritative response must not render the catalog or FAQPage schema.
  if (!items.length) return null;

  return (
    <section id="perguntas-frequentes" className="private-faq w-full min-w-0 scroll-mt-24 break-words border-y border-white/10 bg-[#070807] px-4 py-12 text-[#f4f1ea] sm:px-5 md:px-8 md:py-24 [overflow-wrap:anywhere]">
      <div className="mx-auto grid min-w-0 max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-14">
        <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <div className="min-w-0">
            <p className="private-faq-accent text-[11px] font-bold uppercase tracking-[0.22em] text-[#3dce8a]">{chrome.kicker}</p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.05] tracking-[-0.03em] md:text-5xl">{chrome.title}</h2>
            <p className="mt-4 font-serif text-2xl leading-snug text-white/80">{chrome.subtitle}</p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">{chrome.description}</p>
          </div>
          <div data-private-faq-illustration="intro">
            <EditorialCardIllustration name="institutions" compact />
          </div>
          <ul className="mt-8 space-y-2 text-sm text-white/75">
            {chrome.indicators.map((item) => (
              <li key={item} className="border border-white/10 px-3 py-2">{item}</li>
            ))}
          </ul>
          <div className="mt-8 hidden flex-col gap-2 lg:flex" role="tablist" aria-label={chrome.title}>
            <FilterButton active={category === "all"} onClick={() => setCategory("all")}>{chrome.all}</FilterButton>
            {PRIVATE_FAQ_CATEGORIES.map((item) => (
              <FilterButton key={item.id} active={category === item.id} onClick={() => { setCategory(item.id); postEvent({ kind: "category", locale, category: item.id }); }}>
                <Icon name={item.icon} />
                <span>{chrome.categories[item.id]}</span>
              </FilterButton>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor={searchId} className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">{chrome.search}</label>
          <input
            id={searchId}
            value={query}
            onChange={(event) => search(event.target.value)}
            className="mt-2 block w-full min-w-0 max-w-full border border-white/15 bg-transparent px-4 py-3 text-sm outline-none focus-visible:border-[#3dce8a]"
          />
          <div className="mt-4 flex min-w-0 flex-wrap gap-2 lg:hidden" role="tablist" aria-label={chrome.title}>
            <FilterButton active={category === "all"} onClick={() => setCategory("all")}>{chrome.all}</FilterButton>
            {PRIVATE_FAQ_CATEGORIES.map((item) => (
              <FilterButton key={item.id} active={category === item.id} onClick={() => setCategory(item.id)}>
                <span className="min-w-0">{chrome.categories[item.id]}</span>
              </FilterButton>
            ))}
          </div>
          <p className="mt-4 text-xs uppercase tracking-[0.16em] text-white/45" aria-live="polite">{chrome.count.replace("{n}", String(filtered.length))}</p>

          {priorities.length ? (
            <div className="mt-6">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3dce8a]">{chrome.priority}</h3>
              <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
                {priorities.map((item) => (
                  <FaqRow key={item.slug} item={item} open={open === item.slug} label={chrome.categories[item.category]} shareLabel={chrome.share} copied={copied === item.slug} onToggle={() => toggle(item)} onShare={() => share(item.slug)} />
                ))}
              </ul>
            </div>
          ) : null}

          {filtered.length === 0 ? <p className="mt-8 text-sm leading-7 text-white/70">{chrome.empty}</p> : null}
          <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
            {list.map((item) => (
              <FaqRow key={item.slug} item={item} open={open === item.slug} label={chrome.categories[item.category]} shareLabel={chrome.share} copied={copied === item.slug} onToggle={() => toggle(item)} onShare={() => share(item.slug)} />
            ))}
          </ul>

          <div className="mt-10 min-w-0 border border-white/10 p-4 sm:p-6 md:p-8">
            <p className="private-faq-accent text-[11px] font-bold uppercase tracking-[0.2em] text-[#3dce8a]">{chrome.ctaKicker}</p>
            <h3 className="mt-3 font-serif text-[clamp(1.45rem,6vw,2rem)] leading-tight md:text-4xl">{chrome.ctaTitle}</h3>
            <div data-private-faq-illustration="cta">
              <EditorialCardIllustration name="legacy" compact />
            </div>
            <p className="mt-4 text-sm leading-7 text-white/70">{chrome.ctaText}</p>
            <p className="mt-5 border-l border-[#3dce8a] pl-4 font-serif text-xl leading-snug">{chrome.ctaQuote}</p>
            <p className="mt-5 text-xs uppercase tracking-[0.16em] text-white/55">{chrome.ctaMinimum}</p>
            <div className="mt-6 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={contactUrl} target="_blank" rel="noopener noreferrer" onClick={() => { trackVarejoClick("private_faq_analysis_click", { locale }); postEvent({ kind: "cta_primary", locale }); }} className="inline-flex min-h-12 items-center justify-center bg-[#0f8f56] px-4 text-center text-xs font-bold uppercase tracking-[0.14em] text-white">{chrome.ctaPrimary}</a>
              <a href={contactUrl} target="_blank" rel="noopener noreferrer" onClick={() => { trackVarejoClick("private_faq_team_click", { locale }); postEvent({ kind: "cta_secondary", locale }); }} className="inline-flex min-h-12 items-center justify-center border border-white/20 px-4 text-center text-xs font-bold uppercase tracking-[0.14em]">{chrome.ctaSecondary}</a>
            </div>
            <p className="mt-4 text-xs leading-6 text-white/50">{chrome.ctaNote}</p>
          </div>
          <p className="mt-6 text-xs leading-6 text-white/45">{chrome.disclaimer}</p>
          <p className="mt-2 text-xs leading-6 text-white/45">{chrome.disclaimerExtra}</p>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      }) }} />
    </section>
  );
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick} className={`inline-flex min-h-10 min-w-0 max-w-full items-center gap-2 border px-3 py-2 text-start text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dce8a] ${active ? "border-[#3dce8a] text-white" : "border-white/10 text-white/70"}`}>
      {children}
    </button>
  );
}

function FaqRow({ item, open, label, shareLabel, copied, onToggle, onShare }: { item: PrivateFaqItem; open: boolean; label: string; shareLabel: string; copied: boolean; onToggle: () => void; onShare: () => void }) {
  const panelId = `private-faq-${item.slug}`;
  return (
    <li id={item.slug} className="py-1">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle} className="flex w-full items-start justify-between gap-3 py-4 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dce8a]">
          <span className="min-w-0">
            <span className="block text-[10px] uppercase tracking-[0.16em] text-white/40">{label}</span>
            <span className="mt-1 block font-serif text-xl leading-snug">{item.q}</span>
          </span>
          <span aria-hidden="true" className="shrink-0 pt-1 text-[#3dce8a]">{open ? "-" : "+"}</span>
        </button>
      </h3>
      <div id={panelId} role="region" hidden={!open}>
        {open ? (
          <div className="pb-5">
            <p className="max-w-3xl text-sm leading-7 text-white/75">{item.a}</p>
            <button type="button" onClick={onShare} className="mt-3 text-[11px] uppercase tracking-[0.14em] text-[#3dce8a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dce8a]">{copied ? "OK" : shareLabel}</button>
          </div>
        ) : null}
      </div>
    </li>
  );
}
