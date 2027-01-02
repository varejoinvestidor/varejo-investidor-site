"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { ELITE_PUBLIC_CACHE_TAG } from "./publicEliteSnapshot";
import { revalidatePath, revalidateTag } from "next/cache";
import { getPublisherSession } from "../publisher/supabase/server";
import { normalizeEliteAsset } from "./assets";
import { computeSignalPips, formatPipsLabel } from "./pips";
import { parseSeparateResult } from "./resolveOperationPips";
import {
  installEliteSchemaFromAdmin as installEliteSchemaCore,
  installFullSupabaseSchemaFromAdmin as installFullSupabaseSchemaCore,
} from "../publisher/schema/installFromAdmin";
import { syncEliteMonthlyForReportMonth } from "./syncMonthly";
import { parseEliteSignalTier } from "./signalTier";
import type { EliteMonthlyInput, EliteOperationInput } from "./types";

async function requireEditor() {
  const { supabase, profile } = await getPublisherSession();
  if (!supabase || !profile) return { error: "Sessão inválida." as const };
  if (profile.role !== "admin" && profile.role !== "editor") {
    return { error: "Sem permissão." as const };
  }
  return { supabase };
}

function numOrNull(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return value;
}

function buildOperationRow(input: EliteOperationInput) {
  const entry = numOrNull(input.entry_price);
  const take = numOrNull(input.take_price);
  const stop = numOrNull(input.stop_price);

  const { resultPips, resultLabel } = computeSignalPips({
    asset: input.asset,
    direction: input.direction,
    status: input.status,
    entry,
    take,
    stop,
    closeOutcome: input.close_outcome ?? (input.status === "closed" ? "take" : null),
    manualPips: input.close_outcome === "manual" ? input.result_pips : undefined,
  });

  const useManual =
    input.status === "closed" &&
    input.close_outcome === "manual" &&
    input.result_pips !== undefined &&
    !Number.isNaN(input.result_pips);

  const activeLabel = input.status === "active";
  const separate = useManual ? parseSeparateResult(input.result_label) : null;

  return {
    asset: normalizeEliteAsset(input.asset),
    direction: input.direction,
    status: input.status,
    signal_number: input.signal_number ?? null,
    entry_price: entry,
    take_price: take,
    stop_price: stop,
    close_outcome: input.status === "closed" ? input.close_outcome ?? "take" : null,
    result_pips: activeLabel || separate ? 0 : useManual ? input.result_pips : resultPips,
    result_label:
      input.result_label.trim() ||
      (activeLabel ? "Em andamento" : useManual ? `${input.result_pips >= 0 ? "+" : ""}${input.result_pips} pips` : resultLabel),
    report_month: input.report_month.trim(),
    traded_on: input.traded_on,
    updated_label: input.updated_label.trim(),
    sort_order: input.sort_order,
    show_public: input.show_public,
    signal_tier: parseEliteSignalTier(input.signal_tier),
    updated_at: new Date().toISOString(),
  };
}

async function afterOperationMutation(supabase: SupabaseClient, reportMonth: string, syncMonthly = true) {
  if (syncMonthly) await syncEliteMonthlyForReportMonth(supabase, reportMonth);
  revalidateTag(ELITE_PUBLIC_CACHE_TAG);
  revalidatePath("/api/elite/history");
  revalidatePath("/relatorio-elite");
  revalidatePath("/elite-report");
  revalidatePath("/admin/relatorio-elite");
  revalidatePath("/admin/relatorio-elite/desempenho");
}

/** Cria/atualiza tabelas Elite no Supabase (admin/editor com Postgres na Vercel). */
export async function installEliteSchemaFromAdmin() {
  return installEliteSchemaCore();
}

export async function installFullSupabaseSchemaFromAdmin() {
  return installFullSupabaseSchemaCore();
}

export async function upsertEliteOperation(input: EliteOperationInput) {
  const ctx = await requireEditor();
  if ("error" in ctx) return { ok: false as const, error: ctx.error };

  const row = buildOperationRow(input);
  let previousReportMonth: string | undefined;
  let previousWasPublic = false;
  // Reject duplicate original signal numbers before manual historical registration.
  if (row.signal_number != null) {
    if (!Number.isSafeInteger(row.signal_number) || row.signal_number < 1) return { ok: false as const, error: "Número do sinal inválido." };
    let query = ctx.supabase.from("elite_operations").select("id").eq("signal_number", row.signal_number);
    if (input.id) query = query.neq("id", input.id);
    const { data: duplicates, error: duplicateError } = await query.limit(1);
    if (duplicateError) return { ok: false as const, error: eliteSaveErrorMessage(duplicateError.message) };
    if (duplicates?.length) return { ok: false as const, error: "Este número de sinal já está cadastrado. Busque-o na lista para revisar o registro existente." };
  }

  if (input.id) {
    const { data: previous, error: readError } = await ctx.supabase
      .from("elite_operations").select("report_month,show_public").eq("id", input.id).maybeSingle();
    if (readError) return { ok: false as const, error: eliteSaveErrorMessage(readError.message) };
    previousReportMonth = previous?.report_month;
    previousWasPublic = previous?.show_public === true;
    const { error } = await ctx.supabase.from("elite_operations").update(row).eq("id", input.id);
    if (error) {
      return {
        ok: false as const,
        error: eliteSaveErrorMessage(error.message),
      };
    }
  } else {
    const { error } = await ctx.supabase.from("elite_operations").insert(row);
    if (error) {
      return {
        ok: false as const,
        error: eliteSaveErrorMessage(error.message),
      };
    }
  }

  // Private-only archival edits must not rewrite a published monthly summary.
  const months = new Set([row.show_public ? row.report_month : undefined, previousWasPublic ? previousReportMonth : undefined].filter((value): value is string => Boolean(value)));
  let syncError: string | undefined;
  for (const month of months) {
    const sync = await syncEliteMonthlyForReportMonth(ctx.supabase, month);
    if (!sync.ok) syncError ??= sync.error ?? "Falha ao consolidar mês.";
  }

  revalidateTag(ELITE_PUBLIC_CACHE_TAG);
  revalidatePath("/api/elite/history");
  revalidatePath("/relatorio-elite");
  revalidatePath("/elite-report");
  revalidatePath("/admin/relatorio-elite");
  revalidatePath("/admin/relatorio-elite/desempenho");
  if (syncError) return { ok: false as const, error: `Sinal salvo, mas a consolidação falhou: ${eliteSaveErrorMessage(syncError)}. Não cadastre novamente.` };
  return { ok: true as const };
}

function eliteSaveErrorMessage(message: string): string {
  if (/elite_operations|elite_monthly|schema cache|PGRST205|could not find the table/i.test(message)) {
    return `${message}, instale as tabelas Elite (Copiar SQL no alerta ou Instalar tabelas).`;
  }
  if (/permission denied|row-level security|42501/i.test(message)) {
    return `${message}, confira se seu usuário tem role admin/editor em profiles e se o SQL Elite foi executado.`;
  }
  return message;
}

export async function quickSetEliteOperationPips(id: string, pips: number) {
  const ctx = await requireEditor();
  if ("error" in ctx) return { ok: false as const, error: ctx.error };

  if (!Number.isFinite(pips)) return { ok: false as const, error: "Pips inválidos." };

  const { data: existing, error: fetchError } = await ctx.supabase
    .from("elite_operations")
    .select("report_month, status, show_public")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) return { ok: false as const, error: fetchError?.message ?? "Sinal não encontrado." };

  const label = formatPipsLabel(pips);
  const { error } = await ctx.supabase
    .from("elite_operations")
    .update({
      status: "closed",
      close_outcome: "manual",
      result_pips: pips,
      result_label: label,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { ok: false as const, error: error.message };

  await afterOperationMutation(ctx.supabase, existing.report_month, existing.show_public);
  return { ok: true as const };
}

export async function deleteEliteOperation(id: string) {
  const ctx = await requireEditor();
  if ("error" in ctx) return { ok: false as const, error: ctx.error };

  const { data: existing } = await ctx.supabase.from("elite_operations").select("report_month,show_public").eq("id", id).maybeSingle();
  const { error } = await ctx.supabase.from("elite_operations").delete().eq("id", id);
  if (error) return { ok: false as const, error: error.message };

  if (existing?.report_month) await afterOperationMutation(ctx.supabase, existing.report_month);
  else {
    revalidateTag(ELITE_PUBLIC_CACHE_TAG);
    revalidatePath("/api/elite/history");
    revalidatePath("/relatorio-elite");
    revalidatePath("/admin/relatorio-elite");
    revalidatePath("/admin/relatorio-elite/desempenho");
  }
  return { ok: true as const };
}

export async function upsertEliteMonthly(input: EliteMonthlyInput) {
  const ctx = await requireEditor();
  if ("error" in ctx) return { ok: false as const, error: ctx.error };

  const row = {
    year: input.year,
    month_index: input.month_index,
    month_label: input.month_label,
    signals: input.signals,
    pips: input.pips,
    result_label: input.result_label,
    status_label: input.status_label,
    assets: input.assets,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { error } = await ctx.supabase.from("elite_monthly_reports").update(row).eq("id", input.id);
    if (error) return { ok: false as const, error: error.message };
  } else {
    const { error } = await ctx.supabase.from("elite_monthly_reports").upsert(row, { onConflict: "year,month_index" });
    if (error) return { ok: false as const, error: error.message };
  }

  revalidateTag(ELITE_PUBLIC_CACHE_TAG);
  revalidatePath("/api/elite/history");
  revalidatePath("/relatorio-elite");
  revalidatePath("/admin/relatorio-elite");
  return { ok: true as const };
}
