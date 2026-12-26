import { DEFAULT_COMMERCIAL } from "./split";

export const PARTNERS_PT_COPY_REVIEW_AT="2026-12-26T14:42:00Z";

export type PartnersPublicSettings = {
  affiliate: number;
  leader: number;
  house: number;
  equity: number;
  equitySection: boolean;
  equitySimulator: boolean;
  heroTitle: string | null;
  heroSubtitle: string | null;
  faq: { q: string; a: string }[];
  markets: { code: string; status: string }[];
};

export const DEFAULT_PARTNERS_PUBLIC: PartnersPublicSettings = {
  affiliate: DEFAULT_COMMERCIAL.affiliate,
  leader: DEFAULT_COMMERCIAL.leader,
  house: DEFAULT_COMMERCIAL.house,
  equity: 0,
  equitySection: false,
  equitySimulator: false,
  heroTitle: null,
  heroSubtitle: null,
  faq: [],
  markets: [],
};
