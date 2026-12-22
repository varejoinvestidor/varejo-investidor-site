"use server";

import { revalidatePath } from "next/cache";
import { getPublisherSession } from "../publisher/supabase/server";
import { canViewSiteAnalytics } from "../publisher/permissions";
import { ensureViAnalyticsSchema, probeViAnalyticsSchema } from "./ensureSchema";

export async function installViAnalyticsSchemaFromAdmin(): Promise<{ ok: true } | { ok: false; error?: string }> {
  const { profile } = await getPublisherSession();
  if (profile?.role !== "admin") {
    return { ok: false, error: "Apenas administradores podem instalar o schema." };
  }

  const result = await ensureViAnalyticsSchema();
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/vi-administrador", "layout");
  return { ok: true };
}

/** Checagem somente leitura no layout. Instalação exige a ação explícita acima. */
export async function autoEnsureViAnalyticsForSession(): Promise<{ attempted: boolean; state: string }> {
  const { profile } = await getPublisherSession();
  if (!profile || !canViewSiteAnalytics(profile.role)) {
    return { attempted: false, state: "unauthorized" };
  }
  if (profile.role !== "admin") {
    return { attempted: false, state: "not-admin" };
  }

  return { attempted: true, state: await probeViAnalyticsSchema() };
}
