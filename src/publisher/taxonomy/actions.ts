"use server";

import { cache } from "react";
import { revalidatePath } from "next/cache";
import { collectCatalogPages } from "../public/catalog-pagination";
import { canManageTaxonomy } from "../permissions";
import { getPublisherSession, getPublisherPageSession } from "../supabase/server";

export type CategoryRow = {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string;
  sort_order: number;
};

export type TagRow = {
  id: string;
  slug: string;
  name: string;
};

async function requireStaff(readOnly = false) {
  const { supabase, profile } = await (readOnly ? getPublisherPageSession() : getPublisherSession());
  if (!supabase || !profile) return { error: "Sessão inválida." as const };
  return { supabase, profile };
}

const readCategories = cache(async function readCategories(): Promise<{ ok: true; data: CategoryRow[] } | { ok: false; error: string }> {
  const ctx = await requireStaff(true);
  if ("error" in ctx) return { ok: false, error: ctx.error ?? "Sessão inválida." };
  try {
    const rows = await collectCatalogPages<CategoryRow>(async (from, size) => {
      const { data, error, count } = await ctx.supabase.from("categories")
        .select("id, slug, name_pt, name_en, sort_order", from === 0 ? { count: "exact" } : undefined)
        .order("sort_order").order("id").range(from, from + size - 1);
      if (error || !data) throw Error(error?.message ?? "Categorias indisponíveis.");
      return { rows: data, total: count };
    }, row => row.id);
    return { ok: true, data: rows };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Categorias indisponíveis." };
  }
});

export async function listCategories() {
  return readCategories();
}

export async function updateCategory(
  id: string,
  patch: { name_pt?: string; name_en?: string; sort_order?: number },
) {
  const ctx = await requireStaff();
  if ("error" in ctx) return { ok: false as const, error: ctx.error };
  if (!canManageTaxonomy(ctx.profile.role)) return { ok: false as const, error: "Sem permissão." };

  const { error } = await ctx.supabase.from("categories").update(patch).eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/categorias");
  return { ok: true as const };
}

const readTags = cache(async function readTags() {
  const ctx = await requireStaff(true);
  if ("error" in ctx) return { ok: false as const, error: ctx.error ?? "Sessão inválida." };
  try {
    const rows = await collectCatalogPages<TagRow>(async (from, size) => {
      const { data, error, count } = await ctx.supabase.from("tags")
        .select("id, slug, name", from === 0 ? { count: "exact" } : undefined)
        .order("name").order("id").range(from, from + size - 1);
      if (error || !data) throw Error(error?.message ?? "Tags indisponíveis.");
      return { rows: data, total: count };
    }, row => row.id);
    return { ok: true as const, data: rows };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Tags indisponíveis." };
  }
});

export async function listTags() {
  return readTags();
}

export async function createTag(name: string) {
  const ctx = await requireStaff();
  if ("error" in ctx) return { ok: false as const, error: ctx.error };
  if (!canManageTaxonomy(ctx.profile.role)) return { ok: false as const, error: "Sem permissão." };

  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const { error } = await ctx.supabase.from("tags").insert({ name: name.trim(), slug });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/tags");
  return { ok: true as const };
}
