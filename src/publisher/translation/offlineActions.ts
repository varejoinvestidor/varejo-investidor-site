"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "../articles/actions";
import { slugifyTitle } from "../articles/slug";
import { canEditArticle, canPublish } from "../permissions";
import { isSupportedLocale } from "../../i18n/locales";
import { getPublisherSession } from "../supabase/server";
import { applyOfflineNodes, exportOfflineNodes, type OfflineFields, type OfflineNode, type OfflineStamp } from "./offlineDraft";

type Job = { stamp: OfflineStamp; nodes: OfflineNode[] };
const VERSION = "vi-offline-translation-v1";
const COLUMNS = "id,slug,author_id,language,status,translation_group_id,updated_at,title,subtitle,excerpt,seo_title,seo_description,content" as const;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BUNDLE_BYTES = 850_000;
const errorText = (error: unknown) => error instanceof Error ? error.message : "Não foi possível processar a tradução offline.";

const fields = (row: OfflineFields): OfflineFields => ({
  title: row.title, subtitle: row.subtitle, excerpt: row.excerpt,
  seo_title: row.seo_title, seo_description: row.seo_description,
  content: row.content,
});
function hash(input: unknown): string {
  return createHash("sha256").update(JSON.stringify(input, (_key, value) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
      : value)).digest("hex");
}

async function readPair(draftId: string, language: string) {
  if (typeof draftId !== "string" || !uuid.test(draftId) || !isSupportedLocale(language) || language === "pt") throw new Error("Destino inválido para tradução offline.");
  const { supabase, profile, user } = await getPublisherSession();
  if (!supabase || !profile || !user || !canPublish(profile.role)) throw new Error("Sessão inválida.");
  const { data: draft } = await supabase.from("articles").select(COLUMNS).eq("id", draftId).maybeSingle();
  if (!draft || draft.language !== language || draft.status !== "draft" || !canEditArticle(profile.role, draft.author_id, user.id)) {
    throw new Error("O artigo não é um rascunho autorizado no idioma selecionado.");
  }
  const { data: source } = await supabase.from("articles").select(COLUMNS)
    .eq("translation_group_id", draft.translation_group_id).eq("language", "pt").maybeSingle();
  if (!source || !canEditArticle(profile.role, source.author_id, user.id)) {
    throw new Error("Não encontrei uma origem autorizada em português.");
  }
  const stamp: OfflineStamp = {
    draftId: draft.id, draftLanguage: language, draftHash: hash(draft),
    sourceId: source.id, sourceLanguage: "pt", sourceHash: hash(source),
  };
  return { supabase, draft, source, stamp };
}

export async function exportOfflineTranslation(draftId: string, language: string, editorUpdatedAt: string): Promise<ActionResult<{ format: string; jobs: Job[] }>> {
  try {
    const { draft, source, stamp } = await readPair(draftId, language);
    if (editorUpdatedAt !== draft.updated_at) throw new Error("Recarregue o editor antes de exportar.");
    const nodes = exportOfflineNodes(fields(source), fields(draft));
    const data = { format: VERSION, jobs: [{ stamp, nodes }] };
    if (Buffer.byteLength(JSON.stringify(data), "utf8") > MAX_BUNDLE_BYTES) throw new Error("Este rascunho excede o limite do modo offline.");
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: errorText(error) };
  }
}

export async function importOfflineTranslation(
  draftId: string, language: string, editorUpdatedAt: string, bundle: unknown,
): Promise<ActionResult<{ updated_at: string; slug: string; translated: OfflineFields }>> {
  try {
    const { supabase, draft, source, stamp } = await readPair(draftId, language);
    if (!bundle || typeof bundle !== "object" || Array.isArray(bundle)) throw new Error("Arquivo inválido.");
    if (Buffer.byteLength(JSON.stringify(bundle), "utf8") > MAX_BUNDLE_BYTES) throw new Error("O arquivo excede 850 KB.");
    const { format, jobs } = bundle as { format?: unknown; jobs?: Job[] };
    if (format !== VERSION || !Array.isArray(jobs) || jobs.length === 0 || jobs.length > 100) throw new Error("Formato de tradução desconhecido.");
    const matches = jobs.filter(j => j?.stamp?.draftId === draftId && j.stamp.draftLanguage === language);
    if (matches.length !== 1) throw new Error("O arquivo precisa conter exatamente uma tradução para este rascunho e idioma.");
    if (editorUpdatedAt !== draft.updated_at || hash(matches[0].stamp) !== hash(stamp)) {
      throw new Error("O rascunho ou original mudou após a exportação. Exporte novamente.");
    }
    const translated = applyOfflineNodes(fields(source), fields(draft), matches[0].nodes, language);
    // No status change and no media/tag/category writes. Compare-and-swap prevents replacing a newer draft.
    const slug = draft.slug.startsWith("rascunho-")
      ? [slugifyTitle(translated.title ?? ""), draft.id.slice(0, 8)].filter(Boolean).join("-")
      : draft.slug;
    const { data, error } = await supabase.from("articles").update({ ...translated, slug })
      .eq("id", draft.id).eq("language", language).eq("status", "draft")
      .eq("updated_at", draft.updated_at).select("updated_at,slug").maybeSingle();
    if (error || !data) throw new Error("Não consegui salvar a tradução. Recarregue o editor e confirme se o rascunho continua disponível.");
    revalidatePath("/admin/artigos");
    return { ok: true, data: { ...data, translated } };
  } catch (error) {
    return { ok: false, error: errorText(error) };
  }
}
