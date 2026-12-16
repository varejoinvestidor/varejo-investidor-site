"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import sharp from "sharp";
import { PUBLISHER_CATALOG_TAG } from "../public/catalog-cache-policy";
import { requireAdminPassword } from "../admin/adminAuth";
import { createPublisherServiceClient } from "../supabase/service";
import { getPublisherSession } from "../supabase/server";
import { isSupportedLocale } from "../../i18n/locales";
import type { PublisherRole } from "../types";

export async function getSiteSettings() {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || !profile) return { ok: false as const, error: "Sessão inválida." };

  const { data, error } = await supabase.from("site_settings").select("key, value");
  if (error) return { ok: false as const, error: error.message };

  const map: Record<string, unknown> = {};
  for (const row of data ?? []) {
    map[row.key] = row.value;
  }
  return { ok: true as const, data: map };
}

export async function updateSiteSetting(key: string, value: unknown) {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || !profile) return { ok: false as const, error: "Sessão inválida." };
  if (profile.role !== "admin") return { ok: false as const, error: "Apenas administradores." };

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true as const };
}

export async function listProfiles() {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || !profile) return { ok: false as const, error: "Sessão inválida." };
  if (profile.role !== "admin") return { ok: false as const, error: "Apenas administradores." };

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, created_at, avatar_url")
    .order("created_at", { ascending: false });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, data: data ?? [] };
}

export async function updateUserRole(userId: string, role: string, adminPassword?: string) {
  const { supabase, profile, user } = await getPublisherSession();
  if (!supabase || !profile) return { ok: false as const, error: "Sessão inválida." };
  if (profile.role !== "admin") return { ok: false as const, error: "Apenas administradores." };

  const auth = await requireAdminPassword(adminPassword);
  if (!auth.ok) return auth;

  if (user?.id === userId && role !== "admin") {
    return { ok: false as const, error: "Você não pode remover seu próprio perfil de administrador." };
  }

  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/usuarios");
  return { ok: true as const };
}

export async function invitePublisherUser(input: {
  email: string;
  role: PublisherRole;
  fullName?: string;
  temporaryPassword?: string;
  adminPassword?: string;
}) {
  const { profile, user } = await getPublisherSession();
  if (!profile || profile.role !== "admin") {
    return { ok: false as const, error: "Apenas administradores." };
  }

  const auth = await requireAdminPassword(input.adminPassword);
  if (!auth.ok) return auth;

  const service = createPublisherServiceClient();
  if (!service) return { ok: false as const, error: "Supabase não configurado." };

  const email = input.email.trim().toLowerCase();
  if (!email.includes("@")) return { ok: false as const, error: "E-mail inválido." };

  const role = input.role;
  if (!["admin", "editor", "author", "reviewer"].includes(role)) {
    return { ok: false as const, error: "Perfil inválido." };
  }

  const fullName = input.fullName?.trim() || email.split("@")[0] || "Editor";

  const { data: list } = await service.auth.admin.listUsers({ page: 1, perPage: 200 });
  const exists = list?.users?.find((u) => u.email?.toLowerCase() === email);

  let userId = exists?.id;

  if (!userId) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://www.varejoinvestidor.com";
    const password = input.temporaryPassword?.trim();

    if (password && password.length >= 8) {
      const { data, error } = await service.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (error) return { ok: false as const, error: error.message };
      userId = data.user.id;
    } else {
      const { data, error } = await service.auth.admin.inviteUserByEmail(email, {
        redirectTo: `${siteUrl}/auth/callback?next=/admin`,
        data: { full_name: fullName },
      });
      if (error) return { ok: false as const, error: error.message };
      userId = data.user?.id;
    }
  }

  if (!userId) {
    return { ok: false as const, error: "Não foi possível identificar a conta convidada." };
  }

  // Only this verified administrator action assigns Publisher permissions.
  const { error: profileError } = await service.from("profiles").upsert({
    id: userId,
    email,
    full_name: fullName,
    role,
    invited_by: user?.id ?? null,
  }, { onConflict: "id" });
  if (profileError) {
    return { ok: false as const, error: "Conta identificada, mas o acesso ao Publisher não foi configurado. Tente novamente pelo painel." };
  }

  revalidatePath("/admin/usuarios");
  return { ok: true as const, email };
}

/** Save an explicitly public editorial portrait on the selected account profile. */
export async function updatePublisherPortrait(userId: string, adminPassword: string, formData: FormData) {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || profile?.role !== "admin") return { ok: false as const, error: "Apenas administradores." };
  if (!/^[a-f0-9-]{36}$/i.test(userId)) return { ok: false as const, error: "Usuário inválido." };
  const password = await requireAdminPassword(adminPassword);
  if (!password.ok) return { ok: false as const, error: password.error ?? "Senha inválida." };
  const { data: target } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (!target) return { ok: false as const, error: "Perfil não encontrado." };

  const file = formData.get("portrait");
  if (!(file instanceof File) || !file.size || file.size > 750 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return { ok: false as const, error: "A foto preparada para envio deve ser JPG, PNG ou WebP de até 750 KiB." };
  }

  let bytes: Buffer;
  try {
    const input = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000 });
    const format = (await input.metadata()).format;
    if (!format || !["jpeg", "png", "webp"].includes(format)) throw new Error("Formato incompatível");
    bytes = await input.rotate().resize(320, 320, { fit: "cover" }).webp({ quality: 83 }).toBuffer();
  } catch {
    return { ok: false as const, error: "Não foi possível processar a foto." };
  }

  const bucket = supabase.storage.from("publisher-media");
  const path = `author-portraits/${target.id}/${crypto.randomUUID()}.webp`;
  const { error: uploadError } = await bucket.upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (uploadError) return { ok: false as const, error: "Não foi possível enviar a foto." };
  const url = bucket.getPublicUrl(path).data.publicUrl;
  const { data: saved, error } = await supabase.from("profiles")
    .update({ avatar_url: url }).eq("id", target.id).select("id").maybeSingle();
  if (error || !saved) {
    await bucket.remove([path]);
    return { ok: false as const, error: "Não foi possível salvar a foto no perfil." };
  }

  revalidateTag(PUBLISHER_CATALOG_TAG);
  revalidatePath("/admin/usuarios");
  return { ok: true as const };
}

/** Editorial name and description are public when attached to this profile's published work. */
export async function savePublisherAuthorCard(userId: string, language: string, name: string, description: string, adminPassword: string) {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || profile?.role !== "admin") return { ok: false as const, error: "Apenas administradores." };
  if (!/^[a-f0-9-]{36}$/i.test(userId) || !isSupportedLocale(language)) {
    return { ok: false as const, error: "Usuário ou idioma inválido." };
  }
  name = name.trim();
  description = description.trim();
  if (!name || name.length > 100 || !description || description.length > 420) {
    return { ok: false as const, error: "Preencha nome público (até 100 caracteres) e descrição (até 420)." };
  }
  const password = await requireAdminPassword(adminPassword);
  if (!password.ok) return { ok: false as const, error: password.error ?? "Senha inválida." };
  const { data: target } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (!target) return { ok: false as const, error: "Perfil não encontrado." };
  const { error } = await supabase.from("site_settings").upsert({
    key: `publisher_author_card:${target.id}:${language}`,
    value: { name, description },
    updated_at: new Date().toISOString(),
  });
  if (error) return { ok: false as const, error: "Não foi possível salvar o cartão do autor." };
  revalidateTag(PUBLISHER_CATALOG_TAG);
  revalidatePath("/admin/usuarios");
  return { ok: true as const };
}
