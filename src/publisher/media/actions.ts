"use server";

import { revalidatePath } from "next/cache";
import { getPublisherSession } from "../supabase/server";
import { inspectPublisherImage, MAX_PUBLISHER_IMAGE_BYTES, newPublisherMediaPath } from "./uploadValidation";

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

  if (file.size === 0) return { ok: false as const, error: "Arquivo vazio." };
  if (file.size > MAX_PUBLISHER_IMAGE_BYTES) return { ok: false as const, error: "Arquivo acima de 10 MiB." };

  let buffer: Buffer;
  try {
    buffer = Buffer.from(await file.arrayBuffer());
  } catch {
    return { ok: false as const, error: "Não foi possível ler o arquivo." };
  }
  const format = inspectPublisherImage(buffer, file.type);
  if (buffer.length !== file.size || !format) {
    return { ok: false as const, error: "Formato de imagem inválido ou incompatível com o arquivo." };
  }

  const path = newPublisherMediaPath(format.ext);
  const unresolved = () => ({
    ok: false as const,
    error: "Não foi possível confirmar o envio ou o cadastro. Confira a Biblioteca de mídia antes de tentar novamente.",
    pending: true as const,
    storagePath: path,
  });

  try {
    const { error: uploadError } = await supabase.storage.from("publisher-media").upload(path, buffer, {
      contentType: format.type,
      upsert: false,
    });

    if (uploadError) return unresolved();

    const { data: publicData } = supabase.storage.from("publisher-media").getPublicUrl(path);

    const { data: row, error: dbError } = await supabase
      .from("media")
      .insert({
        storage_path: path,
        file_name: file.name,
        mime_type: format.type,
        byte_size: buffer.length,
        alt_text: formData.get("alt")?.toString() ?? null,
        uploaded_by: user.id,
      })
      .select("id, storage_path")
      .single();

    // Storage and Postgres are separate operations. A timeout can happen after commit.
    // Never remove the object here; reconcile the exact path before any cleanup.
    if (dbError || !row) return unresolved();

    revalidatePath("/admin/midia");
    return { ok: true as const, data: { ...row, publicUrl: publicData.publicUrl } };
  } catch {
    return unresolved();
  }
}

