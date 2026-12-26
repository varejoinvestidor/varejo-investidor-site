import "server-only";
import { createPublisherServiceClient } from "../publisher/supabase/service";
import {ratesValid} from "./split";
import {DEFAULT_PARTNERS_PUBLIC,PARTNERS_PT_COPY_REVIEW_AT,type PartnersPublicSettings} from "./publicSettingsModel";

export async function loadPartnersPublicSettings(locale: string): Promise<PartnersPublicSettings> {
  const db = createPublisherServiceClient();
  if (!db) return DEFAULT_PARTNERS_PUBLIC;
  let heroQuery=db.from("partners_page_content").select("hero_title, hero_subtitle, status").eq("language", locale).eq("status", "published");
  let faqQuery=db.from("partners_faq").select("question, answer, position").eq("language", locale).eq("status", "published");
  // The approved Portuguese rewrite is a new copy baseline. Older records are preserved,
  // but must be explicitly republished by the editor to supersede the new text.
  if(locale==="pt"){heroQuery=heroQuery.gte("updated_at",PARTNERS_PT_COPY_REVIEW_AT);faqQuery=faqQuery.gte("updated_at",PARTNERS_PT_COPY_REVIEW_AT);}
  const [settings, content, faq, markets] = await Promise.all([
    db.from("partners_settings").select("*").eq("id", 1).maybeSingle(),
    heroQuery.maybeSingle(),
    faqQuery.order("position"),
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
    equity: row?.equity_section_public === true && Number.isFinite(Number(row?.equity_percent)) && Number(row?.equity_percent)>=0 && Number(row?.equity_percent)<=100 ? Number(row?.equity_percent) : 0,
    equitySection: row?.equity_section_public === true,
    equitySimulator: row?.equity_section_public === true && row?.equity_simulator_public === true,
    heroTitle: page?.hero_title || null,
    heroSubtitle: page?.hero_subtitle || null,
    faq: ((faq.data ?? []) as { question: string; answer: string }[]).map((item) => ({ q: item.question, a: item.answer })),
    markets: ((markets.data ?? []) as { country_code: string; status: string }[]).map((item) => ({ code: item.country_code, status: item.status })),
  };
}
