"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getPublisherArticlePath, getPublisherHubPath } from "../public/paths";
import { PUBLISHER_CATALOG_TAG } from "../public/catalog-cache-policy";
import { randomUUID } from "crypto";
import { getArticle, type ActionResult } from "../articles/actions";
import { emptyTipTapDocument, slugifyTitle } from "../articles/slug";
import { getPublisherSession } from "../supabase/server";
import { canEditArticle } from "../permissions";
import { translateArticleBatch } from "./tiptapTranslate";
import { isSupportedLocale } from "../../i18n/locales";

export async function listLinkedTranslations(articleId: string) {
  const ctx = await getPublisherSession();
  if (!ctx.supabase || !ctx.profile) return { ok: false as const, error: "Sessão inválida." };

  const { data: base, error } = await ctx.supabase
    .from("articles")
    .select("translation_group_id")
    .eq("id", articleId)
    .maybeSingle();

  if (error || !base) return { ok: false as const, error: "Artigo não encontrado." };

  const { data: siblings } = await ctx.supabase
    .from("articles")
    .select("id, language, title, slug, status")
    .eq("translation_group_id", base.translation_group_id);

  return { ok: true as const, data: siblings ?? [] };
}

export async function createTranslationDraft(
  articleId: string,
  targetLanguage: string,
): Promise<ActionResult<{ id: string }>> {
  const ctx = await getPublisherSession();
  if (!ctx.supabase || !ctx.user || !ctx.profile) return { ok: false, error: "Sessão inválida." };

  const source = await getArticle(articleId);
  if (!source.ok || !source.data) return { ok: false, error: "Artigo não encontrado." };

  if (targetLanguage === source.data.language) {
    return { ok: false, error: "O idioma de destino deve ser diferente do artigo atual." };
  }

  const { data: existing } = await ctx.supabase
    .from("articles")
    .select("id")
    .eq("translation_group_id", source.data.translation_group_id)
    .eq("language", targetLanguage)
    .maybeSingle();

  if (existing) return { ok: true, data: { id: existing.id } };

  const slugBase = slugifyTitle(source.data.title) || source.data.slug;
  const slug = `${slugBase}-${targetLanguage}`;

  const { data, error } = await ctx.supabase
    .from("articles")
    .insert({
      translation_group_id: source.data.translation_group_id,
      title: source.data.title,
      slug,
      subtitle: source.data.subtitle,
      excerpt: source.data.excerpt,
      content: source.data.content,
      cover_image: source.data.cover_image,
      author_id: ctx.user.id,
      category_id: source.data.category_id,
      language: targetLanguage,
      status: "draft",
      sources: source.data.sources,
      references_text: source.data.references_text,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: error?.message ?? "Falha ao criar tradução." };

  await ctx.supabase.from("article_translations").upsert({
    translation_group_id: source.data.translation_group_id,
    article_id: data.id,
    language: targetLanguage,
  });

  revalidatePath("/admin/artigos");
  return { ok: true, data: { id: data.id } };
}

export async function autoTranslateArticle(
  articleId: string,
  targetLanguage: string,
): Promise<
  ActionResult<{
    title: string;
    subtitle: string;
    excerpt: string;
    content: Record<string, unknown>;
    seo_title: string | null;
    seo_description: string | null;
  }>
> {
  const ctx = await getPublisherSession();
  if (!ctx.supabase || !ctx.user || !ctx.profile) return { ok: false, error: "Sessão inválida." };

  const { data: row, error } = await ctx.supabase.from("articles").select("*").eq("id", articleId).maybeSingle();
  if (error || !row) return { ok: false, error: "Artigo não encontrado." };

  if (!canEditArticle(ctx.profile.role, row.author_id, ctx.user.id)) {
    return { ok: false, error: "Sem permissão." };
  }

  const sourceLang = String(row.language);
  const lang = targetLanguage || sourceLang;
  if (sourceLang === lang) {
    return { ok: false, error: "Escolha um idioma diferente na lista ou altere o idioma do artigo." };
  }


  try {
    const { title, subtitle, excerpt, seo_title: seoTitle, seo_description: seoDescription, content } = await translateArticleBatch({
      title: String(row.title ?? ""),
      subtitle: String(row.subtitle ?? ""),
      excerpt: String(row.excerpt ?? ""),
      seo_title: row.seo_title as string | null,
      seo_description: row.seo_description as string | null,
      content: (row.content as Record<string, unknown>) ?? emptyTipTapDocument(),
    }, sourceLang, lang);

    return {
      ok: true,
      data: {
        title,
        subtitle,
        excerpt,
        content,
        seo_title: seoTitle,
        seo_description: seoDescription,
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Tradução falhou." };
  }
}

/** The authenticated editor calls this to translate on-device without process credentials. */
export async function readLinkedSourceForLocalTranslation(articleId: string, sourceLanguage: string, targetLanguage: string): Promise<ActionResult<{
  title: string; subtitle: string; excerpt: string; seo_title: string | null; seo_description: string | null;
  content: Record<string, unknown>;
}>> {
  if (!isSupportedLocale(sourceLanguage) || !isSupportedLocale(targetLanguage) || sourceLanguage === targetLanguage) {
    return { ok: false, error: "Selecione idiomas de origem e destino diferentes." };
  }
  const ctx = await getPublisherSession();
  if (!ctx.supabase || !ctx.user || !ctx.profile) return { ok: false, error: "Sessão inválida." };
  const { data: draft, error } = await ctx.supabase.from("articles")
    .select("author_id, status, language, translation_group_id").eq("id", articleId).maybeSingle();
  if (error || !draft || draft.status !== "draft" || draft.language !== targetLanguage || !canEditArticle(ctx.profile.role, draft.author_id, ctx.user.id)) {
    return { ok: false, error: "A tradução local só pode preencher um rascunho no idioma já salvo." };
  }
  const { data: source, error: sourceError } = await ctx.supabase.from("articles")
    .select("author_id, title, subtitle, excerpt, seo_title, seo_description, content")
    .eq("translation_group_id", draft.translation_group_id).eq("language", sourceLanguage).maybeSingle();
  if (sourceError || !source || !canEditArticle(ctx.profile.role, source.author_id, ctx.user.id)) {
    return { ok: false, error: "Não encontrei uma origem autorizada e vinculada a este rascunho." };
  }
  return { ok: true, data: {
    title: String(source.title ?? ""), subtitle: String(source.subtitle ?? ""), excerpt: String(source.excerpt ?? ""),
    seo_title: source.seo_title ?? null, seo_description: source.seo_description ?? null,
    content: (source.content as Record<string, unknown> | null) ?? emptyTipTapDocument(),
  } };
}

export async function applyAutoTranslateToArticle(
  articleId: string,
  sourceLanguage: string,
  targetLanguage: string,
): Promise<ActionResult> {
  const ctx = await getPublisherSession();
  if (!ctx.supabase || !ctx.user || !ctx.profile) return { ok: false, error: "Sessão inválida." };

  const { data: row, error: readError } = await ctx.supabase.from("articles").select("*").eq("id", articleId).maybeSingle();
  if (readError || !row) return { ok: false, error: "Artigo não encontrado." };

  if (!canEditArticle(ctx.profile.role, row.author_id, ctx.user.id)) {
    return { ok: false, error: "Sem permissão." };
  }


  if (sourceLanguage === targetLanguage || targetLanguage !== row.language) {
    return { ok: false, error: "Selecione um idioma de origem diferente do destino salvo." };
  }
  const { data: source, error: sourceError } = await ctx.supabase.from("articles")
    .select("title, subtitle, excerpt, seo_title, seo_description, content, author_id")
    .eq("translation_group_id", row.translation_group_id)
    .eq("language", sourceLanguage)
    .maybeSingle();
  if (sourceError) return { ok: false, error: "Não consegui ler a versão de origem." };
  if (source && !canEditArticle(ctx.profile.role, source.author_id, ctx.user.id)) {
    return { ok: false, error: "Sem permissão na versão de origem." };
  }
  const original = source ?? row;
  try {
    const { title, subtitle, excerpt, seo_title: seoTitle, seo_description: seoDescription, content } = await translateArticleBatch({
      title: String(original.title ?? ""),
      subtitle: String(original.subtitle ?? ""),
      excerpt: String(original.excerpt ?? ""),
      seo_title: original.seo_title as string | null,
      seo_description: original.seo_description as string | null,
      content: (original.content as Record<string, unknown>) ?? emptyTipTapDocument(),
    }, sourceLanguage, targetLanguage);

    const slug = row.status === "published" ? row.slug : slugifyTitle(title) || `${row.slug}-${targetLanguage}`;

    const { error } = await ctx.supabase
      .from("articles")
      .update({
        title,
        subtitle,
        excerpt,
        content,
        seo_title: seoTitle,
        seo_description: seoDescription,
        language: targetLanguage,
        slug,
      })
      .eq("id", articleId);

    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/artigos");
    revalidatePath(`/admin/artigos/${articleId}`);
    if (row.status === "published") {
      revalidateTag(PUBLISHER_CATALOG_TAG);
      revalidatePath(getPublisherHubPath(targetLanguage));
      revalidatePath(getPublisherArticlePath(targetLanguage, slug));
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Tradução falhou." };
  }
}

export async function translateFromSourceToLanguage(
  articleId: string,
  sourceLanguage: string,
  targetLanguage: string,
): Promise<ActionResult<{ id: string }>> {
  const ctx = await getPublisherSession();
  if (!ctx.supabase || !ctx.user || !ctx.profile) return { ok: false, error: "Sessão inválida." };
  if (sourceLanguage === targetLanguage) return { ok: false, error: "Origem e destino são o mesmo idioma." };

  const sourceLookup = await getArticle(articleId);
  if (!sourceLookup.ok || !sourceLookup.data) return { ok: false, error: "Artigo não encontrado." };

  const { data: sourceRow, error: sourceError } = await ctx.supabase
    .from("articles")
    .select("*")
    .eq("translation_group_id", sourceLookup.data.translation_group_id)
    .eq("language", sourceLanguage)
    .maybeSingle();
  if (sourceError || !sourceRow) {
    return { ok: false, error: "A versão de origem ainda não existe. Salve o artigo nesse idioma antes de traduzir os demais." };
  }
  if (!canEditArticle(ctx.profile.role, sourceRow.author_id, ctx.user.id)) {
    return { ok: false, error: "Sem permissão." };
  }

  const { data: existing, error: targetError } = await ctx.supabase.from("articles")
    .select("id, title, excerpt, status, updated_at")
    .eq("translation_group_id", sourceRow.translation_group_id)
    .eq("language", targetLanguage)
    .maybeSingle();
  if (targetError) return { ok: false, error: "Não consegui conferir a versão de destino." };
  if (existing && (
    existing.status !== "draft" ||
    (existing.excerpt?.trim() && existing.excerpt.trim() !== (sourceRow.excerpt ?? "").trim()) ||
    (existing.title?.trim() && existing.title.trim() !== (sourceRow.title ?? "").trim())
  )) return { ok: true, data: { id: existing.id } };

  try {
    const { title, subtitle, excerpt, seo_title: seoTitle, seo_description: seoDescription, content } = await translateArticleBatch({
      title: String(sourceRow.title ?? ""),
      subtitle: String(sourceRow.subtitle ?? ""),
      excerpt: String(sourceRow.excerpt ?? ""),
      seo_title: sourceRow.seo_title as string | null,
      seo_description: sourceRow.seo_description as string | null,
      content: (sourceRow.content as Record<string, unknown>) ?? emptyTipTapDocument(),
    }, sourceLanguage, targetLanguage);

    // Create only after the provider returned a complete translation.
    const created = existing ? { ok: true as const, data: { id: existing.id } }
      : await createTranslationDraft(String(sourceRow.id), targetLanguage);
    if (!created.ok || !created.data) return { ok: false, error: created.ok ? "Falha ao preparar o idioma." : created.error };
    const { data: current } = await ctx.supabase.from("articles")
      .select("status, updated_at, title, excerpt").eq("id", created.data.id).maybeSingle();
    const changed = existing ? current?.updated_at !== existing.updated_at
      : current?.title !== sourceRow.title || current?.excerpt !== sourceRow.excerpt;
    if (!current || current.status !== "draft" || changed) return { ok: true, data: { id: created.data.id } };
    const slug = slugifyTitle(title) || `${sourceRow.slug}-${targetLanguage}`;
    const { data: written, error } = await ctx.supabase
      .from("articles")
      .update({
        title,
        subtitle,
        excerpt,
        content,
        seo_title: seoTitle,
        seo_description: seoDescription,
        language: targetLanguage,
        slug,
        cover_image: sourceRow.cover_image,
      })
      .eq("id", created.data.id).eq("status", "draft").eq("updated_at", current.updated_at)
      .select("id").maybeSingle();
    if (error) return { ok: false, error: error.message };
    if (written) {
      revalidatePath("/admin/artigos");
      revalidatePath(`/admin/artigos/${created.data.id}`);
    }
    return { ok: true, data: { id: created.data.id } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Tradução falhou." };
  }
}
