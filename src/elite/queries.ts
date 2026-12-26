import type { SupabaseClient } from "@supabase/supabase-js";
import { publicSourceFetch } from "../publisher/supabase/public";
import { createPublisherServiceClient } from "../publisher/supabase/service";
import { getPublisherSession } from "../publisher/supabase/server";
import type { EliteMonthlyReportRow, EliteOperationRow } from "./types";

const ELITE_OPS_PAGE = 1000;

async function fetchAllPublicEliteOperations(
  supabase: SupabaseClient,
  signal?: AbortSignal,
): Promise<{ rows: EliteOperationRow[]; error: { code?: string; message?: string } | null }> {
  const rows: EliteOperationRow[] = [];
  for (let from = 0; ; from += ELITE_OPS_PAGE) {
    const to = from + ELITE_OPS_PAGE - 1;
    const operationQuery = supabase
      .from("elite_operations")
      .select("id,asset,direction,status,signal_tier,result_pips,result_label,report_month,traded_on,updated_label,sort_order,show_public,signal_number,entry_price,take_price,stop_price,close_outcome,updated_at")
      .eq("show_public", true)
      .order("sort_order", { ascending: true })
      .order("updated_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, to);
    const { data, error } = await (signal ? operationQuery.abortSignal(signal) : operationQuery);

    if (error) return { rows, error };
    const page = (data ?? []) as EliteOperationRow[];
    rows.push(...page);
    if (page.length < ELITE_OPS_PAGE) break;
  }
  return { rows, error: null };
}

async function fetchAllEliteOperationsStaff(
  supabase: SupabaseClient,
): Promise<{ rows: EliteOperationRow[]; error: { code?: string; message?: string } | null }> {
  const rows: EliteOperationRow[] = [];
  for (let from = 0; ; from += ELITE_OPS_PAGE) {
    const to = from + ELITE_OPS_PAGE - 1;
    const { data, error } = await supabase
      .from("elite_operations")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("updated_at", { ascending: false })
      .range(from, to);

    if (error) return { rows, error };
    const page = (data ?? []) as EliteOperationRow[];
    rows.push(...page);
    if (page.length < ELITE_OPS_PAGE) break;
  }
  return { rows, error: null };
}

export async function fetchPublicEliteData({ sourceRead = false }: { sourceRead?: boolean } = {}): Promise<{
  operations: EliteOperationRow[];
  monthly: EliteMonthlyReportRow[];
} | null> {
  // Server-only caller; raw public-marked rows are used for accurate pips calculations,
  // then projected/sanitized before caching or serializing. Never expose this client.
  const supabase = createPublisherServiceClient({ fetch: sourceRead ? publicSourceFetch : undefined });
  if (!supabase) { console.warn("[elite-public] source unconfigured"); return null; }
  const started=Date.now();

  const signal = sourceRead ? AbortSignal.timeout(6000) : undefined;
  // The optional service-role-only RPC replaces sequential range requests
  // with one consistent snapshot. During rollout only a missing function is
  // grounds for the legacy paged read; no retry on permission/timeout errors.
  const rpcQuery=supabase.rpc("read_elite_public_snapshot_v1");
  const rpc=await(signal?rpcQuery.abortSignal(signal):rpcQuery);
  if(!rpc.error){
    const payload=rpc.data;
    if(payload && Array.isArray(payload.operations) && payload.operations.every((row:EliteOperationRow)=>row.show_public===true)
       && Array.isArray(payload.monthly)){
      return {operations:payload.operations,monthly:payload.monthly};
    }
    console.warn("[elite-public] invalid snapshot projection");return null;
  }
  if(rpc.error.code!=="PGRST202"&&rpc.error.code!=="42883"){
    console.warn("[elite-public] snapshot RPC unavailable",{code:/^[A-Z0-9]{1,12}$/.test(rpc.error.code??"")?rpc.error.code:"unavailable",elapsedMs:Date.now()-started});return null;
  }
  const monthlyQuery = supabase.from("elite_monthly_reports").select("id,year,month_index,month_label,signals,pips,result_label,status_label,assets").order("year").order("month_index");
  const [{ rows: operations, error: opError }, { data: monthly, error: monthError }] = await Promise.all([
    fetchAllPublicEliteOperations(supabase, signal),
    signal ? monthlyQuery.abortSignal(signal) : monthlyQuery,
  ]);

  if (opError || monthError) {
    const category=(error:{code?:string}|null|undefined)=>!error?"ok":error.code&&/^[A-Z0-9]{1,12}$/.test(error.code)?error.code:"unavailable";
    console.warn("[elite-public] source read failed", { operations:category(opError), monthly:category(monthError), elapsedMs:Date.now()-started });
    return null;
  }

  return {
    operations,
    monthly: (monthly ?? []) as EliteMonthlyReportRow[],
  };
}

export async function fetchStaffEliteData() {
  const { supabase } = await getPublisherSession();
  if (!supabase) {
    return {
      operations: [] as EliteOperationRow[],
      monthly: [] as EliteMonthlyReportRow[],
      error: "Supabase não configurado.",
    };
  }

  const [{ rows: operations, error: opError }, { data: monthly, error: monthError }, { count: totalOperations }] =
    await Promise.all([
      fetchAllEliteOperationsStaff(supabase),
      supabase.from("elite_monthly_reports").select("*").order("year").order("month_index"),
      supabase.from("elite_operations").select("*", { count: "exact", head: true }),
    ]);

  const raw = opError?.message ?? monthError?.message ?? null;
  const error =
    raw && (opError?.code === "PGRST205" || /could not find the table/i.test(raw))
      ? `${raw}, execute o SQL do Relatório Elite no Supabase (botão Copiar SQL) e recarregue.`
      : raw;

  return {
    operations,
    monthly: (monthly ?? []) as EliteMonthlyReportRow[],
    totalOperations: totalOperations ?? operations.length,
    error,
  };
}
