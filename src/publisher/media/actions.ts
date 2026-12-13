"use server";

import { randomUUID } from "node:crypto";
import { isVerifiedPublisherOwner } from "../admin/ensurePublisherProfile";
import { createPublisherServiceClient } from "../supabase/service";
import { MANUAL_PHOTO_BUCKET, MANUAL_PHOTO_TYPES, MAX_MANUAL_PHOTO_BYTES, manualPhotoName, manualPhotoPath, removeManualPhotoObject } from "./manual-photos";
import { revalidatePath } from "next/cache";
import { getPublisherSession } from "../supabase/server";

export type MediaRow = {
  id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  byte_size: number;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  folder: string;
  created_at: string;
};

export async function listMedia(q?: string) {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || !profile) return { ok: false as const, error: "Sessão inválida." };

  let query = supabase.from("media").select("*").order("created_at", { ascending: false }).limit(60);
  if (q?.trim()) {
    query = query.ilike("file_name", `%${q.trim()}%`);
  }

  const { data, error } = await query;
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, data: (data ?? []) as MediaRow[] };
}

export async function uploadMedia(formData: FormData) {
  const { supabase, user, profile } = await getPublisherSession();
  if (!supabase || !user || !profile) return { ok: false as const, error: "Sessão inválida." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false as const, error: "Arquivo inválido." };

  const maxBytes = 10 * 1024 * 1024;
  if (file.size > maxBytes) return { ok: false as const, error: "Arquivo acima de 10 MB." };

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
  if (!allowed.includes(file.type)) return { ok: false as const, error: "Formato não permitido." };

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `uploads/${Date.now()}-${safeName}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from("publisher-media").upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) return { ok: false as const, error: uploadError.message };

  const { data: publicData } = supabase.storage.from("publisher-media").getPublicUrl(path);

  const { data: row, error: dbError } = await supabase
    .from("media")
    .insert({
      storage_path: path,
      file_name: file.name,
      mime_type: file.type,
      byte_size: file.size,
      alt_text: formData.get("alt")?.toString() ?? null,
      uploaded_by: user.id,
    })
    .select("id, storage_path")
    .single();

  if (dbError) return { ok: false as const, error: dbError.message };

  revalidatePath("/admin/midia");
  return { ok: true as const, data: { ...row, publicUrl: publicData.publicUrl } };
}

export type ManualPhoto = { name: string; label: string; bytes: number | null; createdAt: string | null };

async function manualOwner() {
  const { user, profile } = await getPublisherSession();
  if (!user || profile?.role !== "admin" || profile.id !== user.id || !isVerifiedPublisherOwner(user)) return null;
  const service = createPublisherServiceClient();
  return service ? { ownerId: user.id, service } : null;
}

async function privateManualBucket() {
  const ctx = await manualOwner();
  if (!ctx) return { ok: false as const, error: "Acesso restrito à administração.", owner: false };
  const { data, error } = await ctx.service.storage.getBucket(MANUAL_PHOTO_BUCKET);
  if (error || data?.public !== false) {
    return { ok: false as const, error: "Área temporária privada indisponível; nenhum arquivo foi alterado.", owner: true };
  }
  return { ok: true as const, ownerId: ctx.ownerId, bucket: ctx.service.storage.from(MANUAL_PHOTO_BUCKET) };
}

export async function listManualPhotos() {
  const ctx = await privateManualBucket();
  if (!ctx.ok) return ctx;
  const { data, error } = await ctx.bucket.list(`manual/${ctx.ownerId}`, {
    limit: 100,
    sortBy: { column: "created_at", order: "asc" },
  });
  if (error) return { ok: false as const, owner: true, error: "Não foi possível listar as fotos temporárias." };
  const items: ManualPhoto[] = (data ?? []).filter(row => row.id && manualPhotoPath(ctx.ownerId, row.name)).map(row => ({
    name: row.name,
    label: row.name.slice(38),
    bytes: typeof row.metadata?.size === "number" ? row.metadata.size : null,
    createdAt: row.created_at ?? null,
  }));
  return { ok: true as const, items };
}

export async function uploadManualPhoto(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_MANUAL_PHOTO_BYTES || !MANUAL_PHOTO_TYPES.includes(file.type)) {
    return { ok: false as const, error: "Escolha uma imagem válida de até 10 MB." };
  }
  const ctx = await privateManualBucket();
  if (!ctx.ok) return ctx;
  const path = manualPhotoPath(ctx.ownerId, manualPhotoName(randomUUID(), file.name));
  if (!path) return { ok: false as const, error: "Nome de arquivo inválido." };
  const { error } = await ctx.bucket.upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (error) return { ok: false as const, error: "O Supabase não confirmou o envio da imagem temporária." };
  revalidatePath("/admin/midia");
  return { ok: true as const };
}

export async function deleteManualPhoto(name: string, confirmed: boolean) {
  if (confirmed !== true) return { ok: false as const, error: "Confirme a exclusão permanente." };
  const ctx = await privateManualBucket();
  if (!ctx.ok) return ctx;
  const result = await removeManualPhotoObject({ ownerId: ctx.ownerId, name, confirmed, storage: ctx.bucket });
  if (result.ok) revalidatePath("/admin/midia");
  return result;
}

export async function inspectPublicPhotoUsage(id: string) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) return { ok: false as const, error: "Imagem inválida." };
  const ctx = await manualOwner();
  if (!ctx) return { ok: false as const, error: "Acesso restrito à administração." };
  const { data, error } = await ctx.service.rpc("inspect_publisher_public_photo_usage", { photo_id: id });
  const signals = data as string[] | null;
  if (error || !Array.isArray(signals)) return { ok: false as const, error: "Não foi possível conferir o uso interno; a foto permanece protegida." };
  return { ok: true as const, references: signals };
}
