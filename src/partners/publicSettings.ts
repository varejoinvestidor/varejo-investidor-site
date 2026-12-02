import { createPublisherServiceClient } from "../publisher/supabase/service";
import { DEFAULT_COMMERCIAL, DEFAULT_EQUITY, ratesValid } from "./split";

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
  equity: DEFAULT_EQUITY,
  equitySection: true,
  equitySimulator: false,
  heroTitle: null,
  heroSubtitle: null,
  faq: [],
  markets: [],
};

export async function loadPartnersPublicSettings(locale: string): Promise<PartnersPublicSettings> {
  const db = createPublisherServiceClient();
  if (!db) return DEFAULT_PARTNERS_PUBLIC;
  const [settings, content, faq, markets] = await Promise.all([
    db.from("partners_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("partners_page_content").select("hero_title, hero_subtitle, status").eq("language", locale).eq("status", "published").maybeSingle(),
    db.from("partners_faq").select("question, answer, position").eq("language", locale).eq("status", "published").order("position"),
    db.from("partners_markets").select("country_code, status"),
  ]);
  const row = settings.data as {
    affiliate_percent?: number;
    leader_percent?: number;
    house_percent?: number;
    equity_percent?: number;
    equity_section_public?: boolean;
    equity_simulator_public?: boolean;
  } | null;
  const affiliate = Number(row?.affiliate_percent ?? 40);
  const leader = Number(row?.leader_percent ?? 20);
  const house = Number(row?.house_percent ?? 40);
  const safe = ratesValid(affiliate, leader, house);
  const page = content.data as { hero_title?: string | null; hero_subtitle?: string | null } | null;
  return {
    affiliate: safe ? affiliate : 40,
    leader: safe ? leader : 20,
    house: safe ? house : 40,
    equity: Number(row?.equity_percent ?? 20),
    equitySection: row?.equity_section_public !== false,
    equitySimulator: row?.equity_simulator_public === true,
    heroTitle: page?.hero_title || null,
    heroSubtitle: page?.hero_subtitle || null,
    faq: ((faq.data ?? []) as { question: string; answer: string }[]).map((item) => ({ q: item.question, a: item.answer })),
    markets: ((markets.data ?? []) as { country_code: string; status: string }[]).map((item) => ({ code: item.country_code, status: item.status })),
  };
}
