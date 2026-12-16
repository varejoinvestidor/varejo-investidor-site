"use client";

import { AdaptiveEditorialImage } from "../AdaptiveEditorialImage";
import { LEVEL_HERO_MEDIA } from "../../data/institutionalLevelPages/types";

export type MarketLevelId = "formiga" | "lobo" | "harpia";

export function MarketLevelCharacterStage({ level }: { level: MarketLevelId }) {
  const media = LEVEL_HERO_MEDIA[level];

  return (
    <div data-market-mascot={level} className="relative mb-6 aspect-[3/2] overflow-hidden rounded-md border border-slate-500/30 bg-[#f2f3f4]">
      <AdaptiveEditorialImage src={media.hero} alt={media.heroAlt} fill sizes="(min-width: 1024px) 30vw, 90vw" className="object-contain object-center" />
    </div>
  );
}
