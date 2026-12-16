import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchChargesPage, LastlinkError } from "./client";
import { chargeItems, nextPageUrl, normalizeCharge, responseShape, type NormalizedCharge } from "./normalize";

type Db = SupabaseClient;

const FINANCIAL_FIELDS = [
  "status_raw",
  "gross_amount",
  "paid_amount",
  "fees",
  "platform_fee",
  "affiliate_commission",
  "coproducer_commission",
  "creator_commission",
  "net_amount",
  "refund_amount",
  "chargeback_amount",
  "received_amount",
  "payment_status",
] as const;

function older(incoming: string | null, current: unknown) {
  if (!incoming || current == null) return false;
  const left = Date.parse(incoming);
  const right = Date.parse(String(current));
  if (Number.isNaN(left) || Number.isNaN(right)) return false;
  return left < right;
}

function rowFrom(charge: NormalizedCharge, source: string) {
  return {
    external_id: charge.externalId,
    product: charge.productName,
    product_id: charge.productId,
    buyer: charge.buyerName,
    buyer_id: charge.buyerId,
    buyer_email: charge.buyerEmail,
    affiliate_code: charge.affiliateId,
    affiliate_id: charge.affiliateId,
    affiliate_name: charge.affiliateName,
    affiliate_email: charge.affiliateEmail,
    language: charge.language,
    country: charge.country,
    campaign: charge.utmCampaign,
    ordered_at: charge.orderedAt,
    paid_at: charge.paidAt,
    gross_amount: charge.grossAmount,
    paid_amount: charge.paidAmount,
    fees: charge.platformFee,
    platform_fee: charge.platformFee,
    payment_status: charge.statusRaw,
    status_raw: charge.statusRaw,
    refunded: charge.refunded,
    chargeback: charge.chargeback,
    renewal: charge.renewal,
    currency: charge.currency,
    payment_method: charge.paymentMethod,
    installments: charge.installments,
    recurrence: charge.recurrence,
    renewal_number: charge.renewalNumber,
    payment_id: charge.paymentId,
    order_id: charge.orderId,
    commission_percent: charge.commissionPercent,
    affiliate_commission: charge.affiliateCommission,
    coproducer_commission: charge.coproducerCommission,
    creator_commission: charge.creatorCommission,
    net_amount: charge.netAmount,
    refund_amount: charge.refundAmount,
    chargeback_amount: charge.chargebackAmount,
    received_amount: charge.receivedAmount,
    coproducers: charge.coproducers,
    commissions: charge.commissions,
    utm_source: charge.utmSource,
    utm_medium: charge.utmMedium,
    utm_campaign: charge.utmCampaign,
    utm_term: charge.utmTerm,
    utm_content: charge.utmContent,
    src: charge.src,
    sck: charge.sck,
    vtid: charge.vtid,
    source,
    is_test: charge.isTest,
    event_at: charge.eventAt,
    fields_present: charge.fieldsPresent,
    updated_at: new Date().toISOString(),
  };
}

async function rememberChange(db: Db, externalId: string, field: string, previous: unknown, next: unknown, source: string) {
  await db.from("partnership_lastlink_changes").insert({
    external_id: externalId,
    field,
    previous: previous == null ? null : String(previous),
    next: next == null ? null : String(next),
    source,
  });
}

async function linkPartner(db: Db, charge: NormalizedCharge) {
  const affiliateKey = charge.affiliateId || charge.affiliateEmail;
  if (!affiliateKey) return { partner_id: null, suggested_leader_id: null, link_status: "unlinked" };
  const saved = await db.from("partnership_lastlink_links").select("partner_id").eq("lastlink_affiliate_id", affiliateKey).maybeSingle();
  const partnerId = saved.data?.partner_id as string | undefined;
  let partner: { id: string; leader_id: string | null } | null = null;
  if (partnerId) {
    const found = await db.from("partnership_partners").select("id, leader_id").eq("id", partnerId).maybeSingle();
    partner = (found.data as { id: string; leader_id: string | null } | null) ?? null;
  } else {
    const byCode = charge.affiliateId
      ? await db.from("partnership_partners").select("id, leader_id").eq("code", charge.affiliateId).limit(2)
      : { data: [] as { id: string; leader_id: string | null }[] };
    const byEmail = charge.affiliateEmail
      ? await db.from("partnership_partners").select("id, leader_id").ilike("email", charge.affiliateEmail).limit(2)
      : { data: [] as { id: string; leader_id: string | null }[] };
    const matches = [...(byCode.data ?? []), ...(byEmail.data ?? [])];
    const unique = [...new Map(matches.map((item) => [item.id, item])).values()];
    partner = unique.length === 1 ? unique[0] : null;
  }
  if (!partner) return { partner_id: null, suggested_leader_id: null, link_status: "unlinked" };
  return { partner_id: partner.id, suggested_leader_id: partner.leader_id, link_status: partnerId ? "manual" : "linked" };
}

function insideRange(charge: NormalizedCharge, from?: string | null, to?: string | null) {
  if (!from && !to) return true;
  const stamp = charge.paidAt || charge.orderedAt || charge.eventAt;
  if (!stamp) return false;
  const day = stamp.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

export async function applyCharge(db: Db, charge: NormalizedCharge, source: string, reprocess = false) {
  const { data: existing, error: readError } = await db
    .from("partnership_lastlink_orders")
    .select("id, event_at, status_raw, gross_amount, paid_amount, fees, platform_fee, affiliate_commission, coproducer_commission, creator_commission, net_amount, refund_amount, chargeback_amount, received_amount, payment_status, partner_id, leader_id")
    .eq("external_id", charge.externalId)
    .maybeSingle();
  if (readError) return { ok: false as const, error: readError.message, imported: false, updated: false };
  if (!reprocess && older(charge.eventAt, existing?.event_at)) {
    await db.from("partnership_lastlink_findings").insert({
      external_id: charge.externalId,
      kind: "out_of_order",
      detail: "Evento mais antigo que o estado atual. Valores financeiros preservados.",
    });
    return { ok: true as const, imported: false, updated: false };
  }
  const link = await linkPartner(db, charge);
  const row = {
    ...rowFrom(charge, source),
    partner_id: existing?.partner_id ?? link.partner_id,
    leader_id: existing?.leader_id ?? null,
    suggested_leader_id: link.suggested_leader_id,
    link_status: existing?.partner_id ? "manual" : link.link_status,
  };
  const { error } = await db.from("partnership_lastlink_orders").upsert(row, { onConflict: "external_id" });
  if (error) return { ok: false as const, error: error.message, imported: false, updated: false };
  if (existing) {
    for (const field of FINANCIAL_FIELDS) {
      const previous = existing[field as keyof typeof existing];
      const next = row[field as keyof typeof row];
      if (String(previous ?? "") !== String(next ?? "")) await rememberChange(db, charge.externalId, field, previous, next, source);
    }
  }
  return { ok: true as const, imported: !existing, updated: Boolean(existing) };
}

export async function probeLastlink(db: Db, actorId: string | null) {
  const started = new Date().toISOString();
  try {
    const body = await fetchChargesPage();
    const shape = responseShape(body);
    await db.from("partnership_lastlink_sync_runs").insert({
      mode: "probe",
      status: "ok",
      response_shape: shape,
      actor_id: actorId,
      started_at: started,
      finished_at: new Date().toISOString(),
    });
    return { ok: true as const, shape };
  } catch (error) {
    const message = error instanceof LastlinkError ? error.message : "Falha ao consultar a Lastlink.";
    await db.from("partnership_lastlink_sync_runs").insert({
      mode: "probe",
      status: "error",
      errors: 1,
      error_detail: message,
      actor_id: actorId,
      started_at: started,
      finished_at: new Date().toISOString(),
    });
    return { ok: false as const, error: message };
  }
}

export async function importCharges(
  db: Db,
  options: { mode: "historical" | "incremental" | "reprocess"; from?: string | null; to?: string | null; actorId: string | null },
) {
  const started = new Date().toISOString();
  let imported = 0;
  let updated = 0;
  let errors = 0;
  let pages = 0;
  let url: string | null = "https://api.lastlink.com/v1/charges";
  const seen = new Set<string>();
  let shape: ReturnType<typeof responseShape> | null = null;
  const errorNotes: string[] = [];
  try {
    while (url && pages < 100 && !seen.has(url)) {
      seen.add(url);
      pages += 1;
      const body = await fetchChargesPage(url);
      if (!shape) shape = responseShape(body);
      for (const item of chargeItems(body)) {
        const charge = normalizeCharge(item);
        if (!charge) {
          errors += 1;
          errorNotes.push("Cobrança sem identificador reconhecido.");
          continue;
        }
        if (!insideRange(charge, options.from, options.to)) continue;
        const applied = await applyCharge(db, charge, "api", options.mode === "reprocess");
        if (!applied.ok) {
          errors += 1;
          errorNotes.push(applied.error);
          continue;
        }
        if (applied.imported) imported += 1;
        if (applied.updated) updated += 1;
      }
      url = nextPageUrl(body);
    }
    if (url && pages >= 100) errorNotes.push("Consulta interrompida no limite de 100 páginas.");
    await reconcile(db);
    await db.from("partnership_lastlink_sync_runs").insert({
      mode: options.mode,
      status: errors ? "partial" : "ok",
      imported,
      updated,
      errors,
      error_detail: errorNotes.slice(0, 8).join(" ") || null,
      date_from: options.from || null,
      date_to: options.to || null,
      response_shape: { ...(shape ?? {}), pages, dateFilterSent: false },
      actor_id: options.actorId,
      started_at: started,
      finished_at: new Date().toISOString(),
    });
    return { ok: true as const, imported, updated, errors };
  } catch (error) {
    const message = error instanceof LastlinkError ? error.message : "Importação Lastlink indisponível.";
    await db.from("partnership_lastlink_sync_runs").insert({
      mode: options.mode,
      status: "error",
      imported,
      updated,
      errors: errors + 1,
      error_detail: message,
      date_from: options.from || null,
      date_to: options.to || null,
      actor_id: options.actorId,
      started_at: started,
      finished_at: new Date().toISOString(),
    });
    return { ok: false as const, error: message, imported, updated, errors };
  }
}

async function reconcile(db: Db) {
  const { data: orders } = await db.from("partnership_lastlink_orders").select("external_id, source, status_raw, refunded, chargeback").limit(2000);
  const { data: events } = await db.from("partnership_lastlink_events").select("charge_external_id, event_name").limit(2000);
  const charges = new Set((orders ?? []).map((order) => String(order.external_id)));
  const seen = new Set<string>();
  for (const event of events ?? []) {
    const chargeId = event.charge_external_id ? String(event.charge_external_id) : "";
    if (!chargeId || seen.has(`${chargeId}:${event.event_name}`)) continue;
    seen.add(`${chargeId}:${event.event_name}`);
    if (!charges.has(chargeId)) {
      await db.from("partnership_lastlink_findings").insert({
        external_id: chargeId,
        kind: "missing_charge",
        detail: `Evento ${event.event_name ?? "sem nome"} sem cobrança correspondente.`,
      });
    }
  }
}

export async function storeWebhookEvent(db: Db, payload: Record<string, unknown>) {
  const eventId = typeof payload.Id === "string" ? payload.Id : typeof payload.id === "string" ? payload.id : "";
  if (!eventId) return { ok: false as const, status: 400, error: "Evento sem identificador." };
  const charge = normalizeCharge(payload);
  const { error } = await db.from("partnership_lastlink_events").insert({
    external_id: eventId,
    event_name: typeof payload.Event === "string" ? payload.Event : typeof payload.event === "string" ? payload.event : null,
    charge_external_id: charge?.externalId ?? null,
    payload,
    process_status: "received",
    source_created_at: typeof payload.CreatedAt === "string" ? payload.CreatedAt : null,
  });
  if (error && (error.code === "23505" || error.message.includes("duplicate"))) return { ok: true as const, duplicate: true };
  if (error) return { ok: false as const, status: 500, error: "Falha ao registrar o evento." };
  if (!charge) {
    await db.from("partnership_lastlink_events").update({ process_status: "ignored", last_error: "Sem identificador de cobrança." }).eq("external_id", eventId);
    await db.from("partnership_lastlink_findings").insert({
      external_id: eventId,
      kind: "missing_charge_id",
      detail: "Evento registrado sem identificador de cobrança reconhecido.",
    });
    return { ok: true as const, duplicate: false };
  }
  const applied = await applyCharge(db, charge, "webhook");
  await db
    .from("partnership_lastlink_events")
    .update({
      process_status: applied.ok ? "processed" : "failed",
      attempts: 1,
      last_error: applied.ok ? null : applied.error,
    })
    .eq("external_id", eventId);
  if (!applied.ok) {
    await db.from("partnership_lastlink_findings").insert({ external_id: charge.externalId, kind: "sync_failure", detail: applied.error });
  }
  return { ok: true as const, duplicate: false };
}
