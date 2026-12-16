"use server";

import { revalidatePath } from "next/cache";
import { partnershipDb } from "../db";
import { productionSyncEnabled } from "./client";
import { importCharges, probeLastlink } from "./sync";

type Result = { ok: true; message: string } | { ok: false; error: string };

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function testLastlinkConnection(_form?: FormData): Promise<Result> {
  const gate = await partnershipDb(true);
  if (!gate.db || !gate.profile) return { ok: false, error: gate.error ?? "Sem acesso." };
  const result = await probeLastlink(gate.db, gate.profile.id);
  revalidatePath("/admin/partnership/lastlink");
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, message: `Conexão autenticada. A primeira página devolveu ${result.shape.count} cobrança(s). A importação de produção continua desligada.` };
}

export async function syncLastlink(form: FormData): Promise<Result> {
  const gate = await partnershipDb(true);
  if (!gate.db || !gate.profile) return { ok: false, error: gate.error ?? "Sem acesso." };
  if (!productionSyncEnabled()) {
    return { ok: false, error: "Sincronização de produção desligada. Conclua o teste autenticado e só então defina LASTLINK_SYNC_ENABLED=true no servidor." };
  }
  const mode = text(form, "mode");
  if (mode !== "historical" && mode !== "incremental" && mode !== "reprocess") return { ok: false, error: "Modo de importação inválido." };
  const result = await importCharges(gate.db, {
    mode,
    from: text(form, "from") || null,
    to: text(form, "to") || null,
    actorId: gate.profile.id,
  });
  revalidatePath("/admin/partnership/lastlink");
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, message: `Importadas ${result.imported}, atualizadas ${result.updated}, com erro ${result.errors}.` };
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
