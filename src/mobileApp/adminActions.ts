"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { ADMIN_PREVIEW_COOKIE, accessDecision } from "../publisher/admin/access";
import { getPublisherSession } from "../publisher/supabase/server";
import { appFeedReadConfigured } from "./settings";
import { APP_ADMIN_PATH, APP_FEED_SETTINGS_KEY, APP_FEED_SETTINGS_TAG, validAppFeedOrder } from "./controlModel";

export async function saveAppFeedOrder(order: unknown) {
  const { supabase, user, profile } = await getPublisherSession();
  if (!supabase || !user || profile?.role !== "admin" ||
      !accessDecision(APP_ADMIN_PATH, "admin", cookies().get(ADMIN_PREVIEW_COOKIE)?.value).allowed) {
    return { ok: false as const, message: "Apenas a direção pode aplicar ajustes no app." };
  }
  if (!appFeedReadConfigured()) return { ok: false as const, message: "A leitura do catálogo do app não está configurada." };
  if (!validAppFeedOrder(order)) return { ok: false as const, message: "Ordem inválida." };
  const { error } = await supabase.from("site_settings").upsert({
    key: APP_FEED_SETTINGS_KEY, value: { order }, updated_at: new Date().toISOString(),
  }, { onConflict: "key" });
  if (error) return { ok: false as const, message: "Não foi possível salvar. Nenhuma mudança foi confirmada." };
  revalidateTag(APP_FEED_SETTINGS_TAG);
  revalidatePath("/api/public/artigos");
  revalidatePath(APP_ADMIN_PATH);
  return { ok: true as const, message: "Ordem atualizada no catálogo do app. Pode levar até 5 minutos para aparecer." };
}
