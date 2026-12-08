import { AdaptiveEditorialImage } from "./AdaptiveEditorialImage";
import { BRAND_BANNER_ART } from "../data/brandBannerMedia";

const marks = {
  world: "M24 7a17 17 0 1 0 0 34 17 17 0 0 0 0-34Z M7 24h34 M24 7a26 26 0 0 1 0 34 26 26 0 0 1 0-34Z",
  volume: "M8 38h32 M12 34V27h6v7 M22 34V20h6v14 M32 34V11h6v23 M8 19l11-8 7 1 11-6",
  time: "M24 7a17 17 0 1 0 0 34 17 17 0 0 0 0-34Z M24 14v12l8 5 M10 9l4-4 M38 9l-4-4",
  liquidity: "M9 16h30m-6-6 6 6-6 6 M39 32H9m6-6-6 6 6 6 M18 24h12",
  pips: "M8 33h32 M12 33v-8 M20 33v-5 M28 33v-8 M36 33v-5 M13 18l8-6 7 4 8-8 M31 8h5v5",
  lots: "M8 33l16-7 16 7-16 7-16-7Z M8 25l16-7 16 7 M8 17l16-7 16 7-16 7-16-7Z",
  risk: "M24 7l15 6v11c0 7-8 14-15 17-7-3-15-10-15-17V13Z M24 16v12 M24 33h.01",
  capital: "M12 15a12 5 0 1 0 24 0 12 5 0 1 0-24 0 M12 15v17c0 7 24 7 24 0V15 M12 23c0 7 24 7 24 0",
  balance: "M24 8v28 M13 39h22 M11 16h26 M15 16L8 29h14l-7-13Z M33 16l-7 13h14l-7-13Z",
  growth: "M9 39h31 M12 33l9-11 7 3 11-14 M32 11h7v7 M30 32h8 M18 34h6",
  bullion: "M8 33l6-13h20l6 13H8Z M15 20l6-8h14l-1 8 M14 28h20 M19 12l-5 8",
  basket: "M8 21h32l-4 17H12l-4-17Z M15 21l6-10 M33 21l-6-10 M17 27v5 M24 27v5 M31 27v5",
  reserve: "M8 17l16-9 16 9H8Z M12 36h24 M8 40h32 M15 18v18 M24 18v18 M33 18v18",
  research: "M12 7h17l7 7v14 M29 7v8h7 M13 7v31h11 M17 18h11 M17 24h9 M17 30h5 M32 37a6 6 0 1 1 0-12 6 6 0 0 1 0 12z M36 36l5 5",
  factory: "M8 39V23l9 5v-8l9 5v-8l7 5V10h6v29H8Z M14 33h4 M22 33h4 M30 33h4",
} as const;

export type FinanceMark = keyof typeof marks;

export function FinanceCardMark({ kind, className = "" }: { kind: FinanceMark; className?: string }) {
  return (
    <span aria-hidden="true" data-finance-mark={kind} className={`inline-grid size-11 shrink-0 place-items-center rounded-lg border border-gold/[0.29] bg-gold/[0.09] text-gold ${className}`}>
      <svg viewBox="0 0 48 48" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path d={marks[kind]} />
      </svg>
    </span>
  );
}

const scenes = {
  forex: "/mercados/editorial/forex-v1.webp",
  compound: BRAND_BANNER_ART.educacao,
  portfolio: "/mercados/editorial/etfs-v1.webp",
  formiga: BRAND_BANNER_ART.formiga,
  lobo: BRAND_BANNER_ART.lobo,
  harpia: BRAND_BANNER_ART.private,
} as const;

export function FinanceCardScene({ scene, compact = false }: { scene: keyof typeof scenes; compact?: boolean }) {
  return (
    <div data-finance-scene={scene} className={`relative mt-5 w-full overflow-hidden rounded-lg border border-gold/[0.20] bg-paper/[0.035] ${compact ? "h-36 sm:h-44" : "h-44 md:h-64"}`}>
      <AdaptiveEditorialImage src={scenes[scene]} alt="" fill unoptimized sizes={compact ? "(min-width: 1024px) 30vw, 90vw" : "(min-width: 1024px) 42vw, 90vw"} className="object-contain object-center" />
    </div>
  );
}

const tokens: Record<string, string> = { EUR: "€", USD: "$", GBP: "£", JPY: "¥", AUD: "A$", CAD: "C$", CHF: "Fr" };

export function CurrencyPairMark({ pair }: { pair: string }) {
  const [a,b] = pair.split("/").map(p => p.trim());
  if (!a || !b) return null;
  return (
    <div aria-hidden="true" data-currency-pair-mark={pair} dir="ltr" className="flex w-max items-center -space-x-1.5">
      <span className="grid size-8 place-items-center rounded-full border border-gold/[0.38] bg-paper/[0.1] text-xs font-black text-gold">{tokens[a] ?? a}</span>
      <span className="grid size-8 place-items-center rounded-full border border-gold/[0.38] bg-gold/[0.12] text-xs font-black text-gold">{tokens[b] ?? b}</span>
    </div>
  );
}
