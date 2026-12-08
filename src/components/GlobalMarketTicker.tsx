"use client";

import { useEffect, useState } from "react";
import { GLOBAL_MARKET_TICKER_SOURCES, type MarketTapeItem } from "../market/globalMarketTape";

const REFRESH_MS = 45_000;
// Keep this aligned with the mobile header rule in app/institutional.css.
const VISIBLE_TICKER = "(min-width: 768px)";

export function GlobalMarketTicker({ label, locale }: { label: string; locale: string }) {
  const [paused, setPaused] = useState(false);
  const toggleLabel = ({
    pt: "Pausar rolagem das cotações", en: "Pause scrolling quotes", es: "Pausar el desplazamiento de cotizaciones",
    fr: "Mettre en pause le défilement des cours", id: "Jeda pergerakan harga",
  } as Record<string,string>)[locale] ?? "Pause scrolling quotes";
  const [items, setItems] = useState<MarketTapeItem[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const visibleLayout = window.matchMedia(VISIBLE_TICKER);
    let running = false;
    let lastRequest = -Infinity;

    async function refresh() {
      if (!visibleLayout.matches || document.hidden || running || performance.now() - lastRequest < REFRESH_MS) return;
      running = true;
      lastRequest = performance.now();
      try {
        const res = await fetch("/api/market-tape", { signal: controller.signal });
        if (!res.ok) throw new Error("Quotes unavailable");
        const data = (await res.json()) as { items?: MarketTapeItem[] };
        if (!controller.signal.aborted) setItems(data.items ?? []);
      } catch {
        if (!controller.signal.aborted) setItems([]);
      } finally {
        running = false;
      }
    }

    void refresh();
    const interval = window.setInterval(() => void refresh(), REFRESH_MS);
    visibleLayout.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      visibleLayout.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const byLabel = new Map(items.map((item) => [item.label, item]));
  const labels = GLOBAL_MARKET_TICKER_SOURCES.map((item) => item.label);
  const tape = [...labels, ...labels];

  return (
    <div className="global-ticker border-b border-ink/[0.08] bg-ink px-3 text-paper md:px-5">
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-hidden py-1.5 text-[9px] uppercase tracking-[0.16em] sm:gap-7 sm:py-2 sm:text-[11px] sm:tracking-[0.22em]">
        <span className="shrink-0 text-gold">{label}</span>
        {items.length > 0 ? (
          <span className="hidden shrink-0 text-[8px] text-paper/35 sm:inline" aria-hidden>
            ●
          </span>
        ) : null}
        <button type="button" data-vi-no-track className="ticker-pause shrink-0" aria-pressed={paused}
          aria-label={toggleLabel} title={toggleLabel} onClick={() => setPaused(!paused)}>
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
        </button>
        <div className="ticker-track flex min-w-max gap-6" data-paused={paused}>
          {tape.map((label, index) => {
            const item = byLabel.get(label);
            return (
              <span key={`${label}-${index}`} aria-hidden={index >= labels.length || undefined} className="ticker-item flex items-center gap-2">
                <span className="text-paper/75">{label}</span>
                <span className={`ticker-value ${item ? (item.tone === "up" ? "text-rise" : "text-fall") : "text-paper/50"}`}>
                  {item?.changeLabel ?? "—"}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
