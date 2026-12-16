"use client";

import { motion } from "framer-motion";
import type { Locale } from "../../i18n";
import { localizedPath } from "../../i18n/routing";
import { getMarketLabel, publicMarketSlugs, type MarketSlug } from "../../data/marketContent";
import { FinanceCardMark, type FinanceMark } from "../FinanceCardVisual";
import { fadeUp } from "../SiteSections";

const ribbonCopy: Record<"pt" | "en" | "es", { eyebrow: string; title: string; chip: string }> = {
  pt: { eyebrow: "Biblioteca Varejo Investidor", title: "Explore todos os mercados", chip: "Mercado" },
  en: { eyebrow: "Varejo Investidor library", title: "Explore every market", chip: "Market" },
  es: { eyebrow: "Biblioteca Varejo Investidor", title: "Explora todos los mercados", chip: "Mercado" },
};

const marketMarks: Record<MarketSlug, FinanceMark> = {
  forex: "liquidity", acoes: "growth", cripto: "capital", etfs: "basket",
  ouro: "bullion", petroleo: "factory", commodities: "volume", "fundos-imobiliarios": "reserve",
};

function ribbonUi(locale: Locale) {
  if (locale === "pt") return ribbonCopy.pt;
  if (locale === "es") return ribbonCopy.es;
  return ribbonCopy.en;
}

export function MarketExploreRibbon({ locale, currentSlug }: { locale: Locale; currentSlug: MarketSlug }) {
  const ui = ribbonUi(locale);
  const slugs = locale === "pt" ? [...publicMarketSlugs, "fundos-imobiliarios" as MarketSlug] : publicMarketSlugs;

  return (
    <section className="border-t border-gold/[0.14] px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-7xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-gold">{ui.eyebrow}</p>
          <h2 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-paper md:text-4xl">{ui.title}</h2>
        </motion.div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {slugs
            .filter((s) => s !== currentSlug)
            .map((slug) => {
              const href = locale === "pt" ? `/${slug}` : localizedPath(`/${slug}`, locale);
              return (
                <a
                  key={slug}
                  href={href}
                  className="market-explore-card market-explore-card--marked group border border-gold/[0.22] bg-paper/[0.04] transition hover:border-gold/50 hover:bg-gold/[0.08]"
                >
                  <FinanceCardMark kind={marketMarks[slug]} />
                  <span className="min-w-0">
                    <span className="market-explore-eyebrow">{ui.chip}</span>
                    <span className="market-explore-title">{getMarketLabel(slug, locale)}</span>
                  </span>
                </a>
              );
            })}
        </div>
      </div>
    </section>
  );
}
