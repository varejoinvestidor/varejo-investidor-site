import type { SupabaseClient } from "@supabase/supabase-js";
import { formatPipsLabel } from "./pips";
import { parseReportMonth } from "./reportMonth";
import { reconcileMonthlyFromOperations, PROVISIONAL_MONTH } from "./reconcileMonthly";
import type { EliteOperationRow } from "./types";

export async function syncEliteMonthlyForReportMonth(
  supabase: SupabaseClient,
  reportMonth: string,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = parseReportMonth(reportMonth);
  if (!parsed) return { ok: false, error: "Formato de mês inválido (use Maio/2026 ou 11/2026)." };

  const existing = await supabase.from("elite_monthly_reports").select("id,status_label,updated_at")
    .eq("year",parsed.year).eq("month_index",parsed.month_index).maybeSingle();
  if(existing.error) return {ok:false,error:existing.error.message};
  if(existing.data && existing.data.status_label !== PROVISIONAL_MONTH) return {ok:true};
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
  // No source rows does not prove zero signals. Preserve prior provisional data for review.
  if(!computed) return {ok:true};
  const { signals, pips, assets } = computed;

  const row = {
    year: parsed.year,
    month_index: parsed.month_index,
    month_label: parsed.month_label,
    signals,
    pips,
    result_label: formatPipsLabel(pips),
    status_label: PROVISIONAL_MONTH,
    assets,
    updated_at: new Date().toISOString(),
  };

  // Never upsert over an independently edited summary. A competing insert is safe to retry later.
  if(existing.data){
    const update=await supabase.from("elite_monthly_reports").update(row).eq("id",existing.data.id)
      .eq("status_label",PROVISIONAL_MONTH).eq("updated_at",existing.data.updated_at).select("id");
    if(update.error) return {ok:false,error:update.error.message};
    if(!update.data?.length) return {ok:false,error:"Relatório mensal alterado durante a sincronização; confira novamente."};
  }else{
    const insert=await supabase.from("elite_monthly_reports").insert(row);
    if(insert.error && insert.error.code!=="23505") return {ok:false,error:insert.error.message};
  }
  return { ok: true };
}

