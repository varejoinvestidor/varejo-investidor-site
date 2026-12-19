export const MANUAL_PHOTO_BUCKET = "publisher-manual-photo-staging";
export const MANUAL_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export const MAX_MANUAL_PHOTO_BYTES = 10 * 1024 * 1024;
const idPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const namePattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}__[a-z\d_][a-z\d._-]{0,99}$/i;

export function manualPhotoName(uuid: string, fileName: string) {
  const sanitized = fileName.replace(/[^a-z0-9._-]/gi, "_").slice(0, 95);
  const safeName = sanitized.replace(/^[.-]+/, "") || "imagem";
  return `${uuid}__${safeName}`;
}

export function manualPhotoPath(userId: string, name: unknown) {
  return idPattern.test(userId) && typeof name === "string" && namePattern.test(name)
    ? `manual/${userId}/${name}`
    : null;
}

export type ManualPhotoRemoval =
  | { ok: true }
  | { ok: false; error: string };

export async function removeManualPhotoObject({
  ownerId,
  name,
  confirmed,
  storage,
}: {
  ownerId: string | null;
  name: unknown;
  confirmed: boolean;
  storage: { remove: (paths: string[]) => PromiseLike<{ data: readonly unknown[] | null; error: unknown }> };
}): Promise<ManualPhotoRemoval> {
  if (!ownerId) return { ok: false, error: "Acesso restrito à administração." };
  const path = manualPhotoPath(ownerId, name);
  if (!path || !confirmed) return { ok: false, error: "Arquivo temporário ou confirmação inválida." };
  const { data, error } = await storage.remove([path]);
  if (error || Array.isArray(data) === false || data.length !== 1) {
    return { ok: false, error: "O Supabase não confirmou a exclusão. Recarregue a lista antes de tentar novamente." };
  }
  return { ok: true };
}
