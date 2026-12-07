import { BRAND_BANNER_ART } from "../brandBannerMedia";
import type { FormationTrackId } from "../formationPricing";
import type { SupportedLocale } from "../../i18n/locales";

export type LevelId = FormationTrackId;

export type LevelPageUi = {
  competenciesTitle: string;
  philosophyTitle: string;
  coreMessageLabel: string;
  evolutionTitle: string;
  formationTitle: string;
  formationText: string;
  formationStepLabel: string;
  compareTitle: string;
  compareSubtitle: string;
  compareProgression: string;
  pricingEyebrow: string;
  viewEducation: string;
  otherLevels: string;
  levelFormiga: string;
  levelLobo: string;
  levelHarpia: string;
};

export type LevelCharacterCopy = {
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  conceptTitle: string;
  conceptIntro: string;
  competencies: string[];
  philosophyParagraphs: string[];
  coreMessage: string;
  evolutionText: string;
  compareTagline: string;
  compareSummary: string;
  primaryCta: string;
  primaryHref: "free" | "/sinais" | "/servicos";
  secondaryCta: string;
};

export type EvolutionCompareStep = {
  id: LevelId;
  name: string;
  tagline: string;
  summary: string;
};

export type LevelLocalePack = Record<LevelId, LevelCharacterCopy>;

export type LevelHeroMedia = {
  hero: string;
  heroAlt: string;
  philosophy: string;
  philosophyAlt: string;
};

export const LEVEL_HERO_MEDIA: Record<LevelId, LevelHeroMedia> = {
  formiga: {
    hero: BRAND_BANNER_ART.formiga,
    heroAlt: "Formiga, fundação educacional Varejo Investidor",
    philosophy: BRAND_BANNER_ART.educacao,
    philosophyAlt: "Formiga, Lobo e Harpia, progressão da formação",
  },
  lobo: {
    hero: BRAND_BANNER_ART.lobo,
    heroAlt: "Lobo, estratégia e leitura de mercado",
    philosophy: BRAND_BANNER_ART.institucional,
    philosophyAlt: "Visão institucional de mercados e estratégia",
  },
  harpia: {
    hero: BRAND_BANNER_ART.elite,
    heroAlt: "Harpia, visão global e patrimônio",
    philosophy: BRAND_BANNER_ART.private,
    philosophyAlt: "Macroeconomia e estrutura patrimonial global",
  },
};

/** Personagem nos banners modelo A (Canal Formiga / Lobo). Lobo usa recorte vertical, não o hero da home. */
export const CHANNEL_SPLIT_BANNER_MEDIA: Record<
  "formiga" | "lobo" | "elite" | "educacao" | "select" | "private",
  { hero: string; heroAlt: string }
> = {
  formiga: {
    hero: BRAND_BANNER_ART.formiga,
    heroAlt: "Formiga, fundação educacional Varejo Investidor",
  },
  lobo: {
    hero: BRAND_BANNER_ART.lobo,
    heroAlt: "Lobo, estratégia e leitura de mercado",
  },
  elite: {
    hero: BRAND_BANNER_ART.elite,
    heroAlt: "Harpia, Research Elite Varejo Investidor",
  },
  educacao: {
    hero: BRAND_BANNER_ART.educacao,
    heroAlt: "Formiga, Lobo e Harpia, base educacional Varejo Investidor",
  },
  select: {
    hero: BRAND_BANNER_ART.select,
    heroAlt: "Select, estratégia patrimonial e exposição global",
  },
  private: {
    hero: BRAND_BANNER_ART.private,
    heroAlt: "Private, estrutura patrimonial internacional",
  },
};

export type LocaleLevelSource = Partial<Record<SupportedLocale, LevelLocalePack>>;
