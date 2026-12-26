"use server";

import { revalidatePath } from "next/cache";
import { partnershipDb } from "../db";

type Result = { ok: true; message: string } | { ok: false; error: string };

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function testLastlinkConnection(_form?: FormData):Promise<Result>{
 return {ok:false,error:"Consulta legada desativada. Use o relatório oficial agregado."};
}
export async function syncLastlink(_form:FormData):Promise<Result>{
 return {ok:false,error:"Importação individual desativada por privacidade."};
}
export async function associateLastlinkPartner(form: FormData): Promise<Result> {
  const gate = await partnershipDb(true);
  if (!gate.db || !gate.profile) return { ok: false, error: gate.error ?? "Sem acesso." };
  const id = text(form, "id");
  if (!id) return { ok: false, error: "Cobrança inválida." };
  const partnerId = text(form, "partner_id") || null;
  const leaderId = text(form, "leader_id") || null;
  const { data: order, error: readError } = await gate.db
    .from("partnership_lastlink_orders")
    .select("external_id, affiliate_id")
    .eq("id", id)
    .maybeSingle();
  if (readError || !order) return { ok: false, error: readError?.message ?? "Cobrança não encontrada." };
  const { error } = await gate.db
    .from("partnership_lastlink_orders")
    .update({
      partner_id: partnerId,
      leader_id: leaderId,
      link_status: partnerId ? "manual" : "unlinked",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };
  const affiliateId = typeof order.affiliate_id === "string" ? order.affiliate_id : "";
  if (affiliateId) {
    await gate.db.from("partnership_lastlink_links").upsert(
      { lastlink_affiliate_id: affiliateId, partner_id: partnerId, note: text(form, "note") || null, actor_id: gate.profile.id },
      { onConflict: "lastlink_affiliate_id" },
    );
  }
  await gate.db.from("partnership_audit").insert({
    area: "lastlink",
    action: "associate",
    actor_id: gate.profile.id,
    detail: String(order.external_id),
  });
  revalidatePath("/admin/partnership/lastlink");
  revalidatePath(`/admin/partnership/lastlink/${id}`);
  return { ok: true, message: partnerId ? "Parceiro associado." : "Associação removida. Nenhuma comissão foi recalculada." };
}
