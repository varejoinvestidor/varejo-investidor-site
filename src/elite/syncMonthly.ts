import type { SupabaseClient } from "@supabase/supabase-js";
import { formatPipsLabel } from "./pips";
import { parseReportMonth } from "./reportMonth";
import { reconcileMonthlyFromOperations } from "./reconcileMonthly";
import type { EliteOperationRow } from "./types";

export async function syncEliteMonthlyForReportMonth(
  supabase: SupabaseClient,
  reportMonth: string,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = parseReportMonth(reportMonth);
  if (!parsed) return { ok: false, error: "Formato de mês inválido (use Maio/2026 ou 11/2026)." };

  // Historic records store both named and numeric months. Fetch the candidate year
  // with stable pagination, then compare parsed month keys rather than raw labels.
  const pageSize = 500;
  const list: EliteOperationRow[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase.from("elite_operations").select("*")
      .ilike("report_month", `%/${parsed.year}%`).eq("show_public", true)
      .order("id").range(from, from + pageSize - 1);
    if (error) return { ok: false, error: error.message };
    const page = (data ?? []) as EliteOperationRow[];
    list.push(...page.filter(operation => {
      const month = parseReportMonth(operation.report_month);
      return month?.year === parsed.year && month.month_index === parsed.month_index;
    }));
    if (page.length < pageSize) break;
  }
  const [computed] = reconcileMonthlyFromOperations([], list);
  const { signals = 0, pips = 0, assets = [], status_label = "Disponível" } = computed ?? {};

  const row = {
    year: parsed.year,
    month_index: parsed.month_index,
    month_label: parsed.month_label,
    signals,
    pips,
    result_label: computed?.result_label ?? formatPipsLabel(pips),
    status_label,
    assets,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("elite_monthly_reports").upsert(row, { onConflict: "year,month_index" });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
