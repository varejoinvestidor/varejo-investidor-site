"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPage, requirePartnershipPage } from "../publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../publisher/supabase/service";
import { ratesValid } from "./split";
import {isSupportedLocale} from "../i18n/locales";

async function db() {
  const client = createPublisherServiceClient();
  if (!client) throw new Error("Serviço do banco indisponível.");
  return client;
}

export async function saveCommercialRule(formData: FormData) {
  const profile=await requireAdminPage();
  if (formData.get("confirm") !== "yes" || !String(formData.get("note")??"").trim()) throw new Error("Confirme a revisão e informe a nota da versão.");
  if (["affiliate","leader","house"].some(k=>!String(formData.get(k)??"").trim())) throw new Error("Informe os três percentuais.");
  const affiliate = Number(formData.get("affiliate"));
  const leader = Number(formData.get("leader"));
  const house = Number(formData.get("house"));
  if (!ratesValid(affiliate, leader, house)) throw new Error("A soma comercial precisa ser 100%.");
  const client = await db();
  const expected=String(formData.get("expected_updated_at")??"");
  if(!Number.isFinite(Date.parse(expected)))throw new Error("Configuração indisponível; recarregue antes de alterar.");
  const saved=await client.rpc("partners_review_commercial_split",{p_actor:profile.id,p_expected:expected,p_affiliate:affiliate,p_leader:leader,p_house:house,p_note:String(formData.get("note")??"").trim()});
  if(saved.error||saved.data!==true)throw new Error("Regra não alterada. Confira a versão atual, os percentuais e a disponibilidade da revisão.");
  revalidatePath("/partners");
  revalidatePath("/admin/partnership/comissoes");
}

export async function saveEquityPublication(formData: FormData) {
  await requireAdminPage();
  const client = await db();
  const row = {
    equity_section_public: formData.get("section") === "on",
    equity_simulator_public: formData.get("simulator") === "on",
    updated_at: new Date().toISOString(),
  };
  const saved = await client.from("partners_settings").update(row).eq("id", 1);
  if (saved.error) throw new Error(saved.error.message);
  await client.from("partners_audit_logs").insert({ entity: "equity", action: "publish", snapshot: row });
  revalidatePath("/partners");
}

export async function savePartnersHero(formData: FormData) {
  await requirePartnershipPage();
  const client = await db();
  const language = String(formData.get("language") ?? "pt");
  if(!isSupportedLocale(language))throw new Error("Idioma inválido.");
  const row = {
    language,
    hero_title: String(formData.get("hero_title") ?? "").trim(),
    hero_subtitle: String(formData.get("hero_subtitle") ?? "").trim(),
    status: formData.get("status") === "published" ? "published" : "draft",
    updated_at: new Date().toISOString(),
  };
  const saved = await client.from("partners_page_content").upsert(row);
  if (saved.error) throw new Error(saved.error.message);
  revalidatePath("/partners");
}

export async function saveInterestStatus(formData: FormData) {
  await requirePartnershipPage();
  const client = await db();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "received");
  const allowed = ["received", "review", "contacted", "meeting", "documents", "approved", "formalization", "active", "declined", "archived"];
  if (!allowed.includes(status)) throw new Error("Status inválido.");
  const saved = await client.from("partner_interest").update({ status }).eq("id", id);
  if (saved.error) throw new Error(saved.error.message);
}

export async function saveCorporateMember(formData: FormData) {
  await requireAdminPage();
  const client = await db();
  const stake = Number(formData.get("stake_percent"));
  if (!(stake >= 0 && stake <= 100)) throw new Error("Percentual inválido.");
  const existing = await client.from("partners_corporate_members").select("stake_percent");
  const sum = (existing.data ?? []).reduce((total, row) => total + Number(row.stake_percent), 0) + stake;
  if (sum > 100) throw new Error("A soma das participações na sociedade independente passa de 100%.");
  const saved = await client.from("partners_corporate_members").insert({
    name: String(formData.get("name") ?? "").trim(),
    stake_percent: stake,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
  if (saved.error) throw new Error(saved.error.message);
}

export async function saveFaq(formData: FormData) {
  await requirePartnershipPage();
  if(!isSupportedLocale(String(formData.get("language")??"pt")))throw new Error("Idioma inválido.");
  if(!String(formData.get("question")??"").trim()||!String(formData.get("answer")??"").trim())throw new Error("Preencha pergunta e resposta.");
  const client = await db();
  const saved = await client.from("partners_faq").insert({
    language: String(formData.get("language") ?? "pt"),
    question: String(formData.get("question") ?? "").trim(),
    answer: String(formData.get("answer") ?? "").trim(),
    position: Number(formData.get("position") ?? 0),
    status: formData.get("status") === "published" ? "published" : "draft",
  });
  if (saved.error) throw new Error(saved.error.message);
  revalidatePath("/partners");
}

export async function saveMarket(formData: FormData) {
  await requirePartnershipPage();
  const client = await db();
  const status = String(formData.get("status") ?? "interest");
  if (!["active", "developing", "interest"].includes(status)) throw new Error("Status inválido.");
  const saved = await client.from("partners_markets").upsert({
    country_code: String(formData.get("country_code") ?? "").trim().toUpperCase(),
    status,
    note: String(formData.get("note") ?? "").trim() || null,
    updated_at: new Date().toISOString(),
  });
  if (saved.error) throw new Error(saved.error.message);
}
