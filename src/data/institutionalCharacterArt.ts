import { BRAND_BANNER_ART } from "./brandBannerMedia";

const scene = (src: string) => ({ src, width: 1080, height: 720 });
const cutout = (src: string, width: number, height: number) => ({ src, width, height });

/** Fixed institutional imagery only; do not use this for user-supplied or historical article media. */
export const INSTITUTIONAL_CHARACTER_ART = {
  trio: cutout("/banners/artes/trio-retrato-v2.webp", 1120, 747),
  harpia: cutout("/banners/artes/harpia-retrato-v2.webp", 777, 880),
  institutions: cutout("/banners/artes/harpia-instituicoes-v2.webp", 1120, 747),
  study: scene(BRAND_BANNER_ART.educacao),
  research: scene(BRAND_BANNER_ART.elite),
  privatePlanning: scene(BRAND_BANNER_ART.private),
  privateFamily: cutout("/banners/artes/private-familia-v2.webp", 896, 1120),
  servicesAgreement: cutout("/banners/artes/services-acordo-v2.webp", 1120, 747),
} as const;
