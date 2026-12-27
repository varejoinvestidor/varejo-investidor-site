"use server";

import { createHash } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { canPublish } from "../permissions";
import { getPublisherSession } from "../supabase/server";
import { publicationTags } from "../public/cache-tags";
import { getPublisherArticlePath, getPublisherHubPath } from "../public/paths";
import { isExampleCorrectionId, parseExampleCorrectionManifest, planExamplePatch, type ExamplePatch, type ExampleRow } from "./publishedExampleCorrections";

type PreviewItem = {
  id: string; locale: string; slug: string; currency: string; title?: string;
  state: "ready" | "already_applied" | "blocked";
  ticket?: string; publishedAt?: string; minutes?: number;
  edits?: ExamplePatch["edits"]; error?: string;
};
type Receipt = { id: string; locale: string; slug: string; publishedAt?: string;
  state: "updated" | "already_applied" | "stale" | "uncertain" | "not_attempted" };
const fail = (error: string) => ({ ok: false as const, error });
const env = () => process.env.PUBLISHER_EXAMPLE_CORRECTION_MODE ?? "";
const rowFields = "id,title,author_id,language,slug,status,translation_group_id,updated_at,published_at,cover_image,content,excerpt";

async function loadBatch(sourceId: string, raw: string) {
  if (!isExampleCorrectionId(sourceId)) return fail("Original inválido.");
  const s = await getPublisherSession();
  if (!s.supabase || !s.user || !s.profile || !canPublish(s.profile.role)) return fail("Somente perfis com permissão para publicar.");
  let items: ExamplePatch[];
  try { items = parseExampleCorrectionManifest(raw); }
  catch (e) { return fail(e instanceof SyntaxError ? "O arquivo não é JSON válido." : e instanceof Error ? e.message : "Pacote inválido."); }
  if (items.some(i => i.id === sourceId)) return fail("O original PT não pode ser alvo desta correção de versões.");
  const [source, targets] = await Promise.all([
    s.supabase.from("articles").select("id,language,status,translation_group_id")
      .eq("id", sourceId).eq("status", "published").eq("language", "pt").maybeSingle(),
    s.supabase.from("articles").select(rowFields).in("id", items.map(i => i.id)).returns<ExampleRow[]>(),
  ]);
  if (source.error || !source.data?.translation_group_id || targets.error) return fail("Não foi possível verificar o original PT publicado e os destinos.");
  const rows = new Map((targets.data ?? []).map(row => [row.id, row]));
  return { ok: true as const, items, rows, group: String(source.data.translation_group_id),
    supabase: s.supabase, userId: s.user.id };
}

function verify(batch: Extract<Awaited<ReturnType<typeof loadBatch>>, { ok: true }>, item: ExamplePatch) {
  const row = batch.rows.get(item.id);
  if (!row) throw Error("Não foi encontrado artigo com este ID e permissão de leitura.");
  const result = planExamplePatch(row, batch.group, item);
  // Fingerprint of the exact reviewed revision and package, not an authorization token.
  const ticket = createHash("sha256").update(JSON.stringify({
    by: batch.userId, group: batch.group, item, at: row.updated_at, published: row.published_at,
    body: row.content, excerpt: row.excerpt,
  })).digest("hex");
  return { row, result, ticket };
}

export async function previewPublishedExampleCorrections(sourceId: string, raw: string) {
  if (!["preview", "write"].includes(env())) return fail("Correção de exemplos desativada.");
  const batch = await loadBatch(sourceId, raw);
  if (!batch.ok) return batch;
  const result: PreviewItem[] = batch.items.map(item => {
    const base = { id: item.id, locale: item.locale, slug: item.slug, currency: item.currency };
    try {
      const { row, result, ticket } = verify(batch, item);
      return { ...base, state: result.state, ticket, title: row.title,
        publishedAt: row.published_at ?? undefined, minutes: result.minutes, edits: result.edits };
    } catch (error) {
      return { ...base, state: "blocked", error: error instanceof Error ? error.message : "Falha de conferência." };
    }
  });
  return { ok: true as const, items: result };
}

export async function applyPublishedExampleCorrections(
  sourceId: string, raw: string, selection: { id: string; ticket: string }[], confirmation: string,
) {
  if (env() !== "write") return fail("A gravação não está habilitada.");
  if (confirmation !== "CORRIGIR SOMENTE OS EXEMPLOS HIPOTÉTICOS" || !Array.isArray(selection) ||
    selection.length < 1 || selection.length > 5 || new Set(selection.map(v => v?.id)).size !== selection.length ||
    selection.some(v => !isExampleCorrectionId(v?.id) || typeof v?.ticket !== "string" || !/^[a-f0-9]{64}$/.test(v.ticket)))
    return fail("Confirmação e seleção do lote obrigatórias.");
  const batch = await loadBatch(sourceId, raw);
  if (!batch.ok) return batch;
  const selected = new Map(selection.map(v => [v.id, v.ticket]));
  const items = batch.items.filter(item => selected.has(item.id));
  if (items.length !== selected.size) return fail("A seleção não pertence ao pacote.");
  const planned: ReturnType<typeof verify>[] = [];
  for (const item of items) {
    try {
      const checked = verify(batch, item);
      if (checked.result.state !== "already_applied" && checked.ticket !== selected.get(item.id))
        return fail("Uma versão mudou desde a prévia. Nenhuma correção foi aplicada neste lote.");
      planned.push(checked);
    } catch {
      return fail("O lote não corresponde mais à prévia. Nenhuma correção foi aplicada.");
    }
  }
  const receipts: Receipt[] = [];
  let stopped = false;
  for (const [index, { row, result, ticket }] of planned.entries()) {
    const item = items[index];
    const base = { id: item.id, locale: item.locale, slug: item.slug };
    if (stopped) { receipts.push({ ...base, state: "not_attempted" }); continue; }
    if (result.state === "already_applied") {
      receipts.push({ ...base, state: "already_applied", publishedAt: row.published_at! });
      continue;
    }
    // Single-row CAS with authenticated client and RLS. Content alone is mutable.
    // Never call saveAndPublishArticle: it would set published_at to now.
    const changed = await batch.supabase.from("articles").update({ content: result.doc, ...(result.excerpt !== undefined ? {excerpt:result.excerpt} : {}) })
      .eq("id", row.id).eq("language", row.language).eq("slug", row.slug)
      .eq("translation_group_id", batch.group).eq("status", "published")
      .eq("published_at", row.published_at!).eq("updated_at", row.updated_at)
      .select("id,language,slug,status,published_at,cover_image,content,excerpt").maybeSingle();
    if (changed.error) {
      receipts.push({ ...base, state: "uncertain" }); stopped = true; continue;
    }
    if (!changed.data) {
      receipts.push({ ...base, state: "stale" }); stopped = true; continue;
    }
    const receipt = changed.data;
    if (receipt.published_at !== row.published_at || receipt.slug !== row.slug || receipt.language !== row.language ||
        receipt.status !== "published" || receipt.cover_image !== row.cover_image) {
      receipts.push({ ...base, state: "uncertain" }); stopped = true; continue;
    }
    try {
      const replay = planExamplePatch({ ...row, content: receipt.content, excerpt: receipt.excerpt }, batch.group, item);
      if (replay.state !== "already_applied") throw Error();
      revalidatePath(getPublisherArticlePath(row.language, row.slug));
      revalidatePath(getPublisherHubPath(row.language));
      revalidatePath(`/admin/artigos/${row.id}`);
      for (const tag of publicationTags([{slug:row.slug,language:row.language,translation_group_id:batch.group}])) revalidateTag(tag);
      const audit = await batch.supabase.from("activity_logs").insert({
        actor_id: batch.userId, entity_type: "article", entity_id: row.id,
        action: "article.hypothetical_currency_corrected",
        metadata: { locale: row.language, currency: item.currency, patch: ticket, edits: result.edits.length },
      });
      if (audit.error) throw Error();
    } catch {
      receipts.push({ ...base, state: "uncertain" }); stopped = true; continue;
    }
    receipts.push({ ...base, state: "updated", publishedAt: row.published_at! });
  }
  return { ok: true as const, receipts };
}
