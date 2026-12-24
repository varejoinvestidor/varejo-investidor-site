import "server-only";
import { getPublisherSession } from "../../publisher/supabase/server";
import { accessDecision, ADMIN_PREVIEW_COOKIE } from "../../publisher/admin/access";
import { cookies } from "next/headers";
import { summarizeVerified } from "./periods.mjs";

export const RESEARCH_PATH = "/admin/relatorio-elite/research";
export const isUuid = (s: unknown): s is string => typeof s === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
export function stagingWritesEnabled() {
  return process.env.ELITE_RESEARCH_FACTS_WRITE === "true" && process.env.VERCEL_ENV === "preview";
}
export async function researchSession() {
  const session = await getPublisherSession();
  if (!session.supabase || !session.user || !session.profile || !["admin","editor"].includes(session.profile.role)) return null;
  if (!accessDecision(RESEARCH_PATH, session.profile.role, cookies().get(ADMIN_PREVIEW_COOKIE)?.value).allowed) return null;
  return { supabase: session.supabase };
}
const opFields = "id,signal_number,asset,direction,status,report_month,updated_at,show_public";
const factFields = "operation_id,operation_version,asset,market,venue,closed_on,value,unit,currency,source_kind,evidence_ref,revision,verified_at,current_asset,current_status,current_version,show_public";
export async function loadResearchAdmin(query: {search: string; operation: string; bounds: {from:string;to:string}}) {
  const ctx = await researchSession();
  if (!ctx) return null;
  const db = ctx.supabase;
  let list = db.from("elite_operations").select(opFields).eq("status","closed").order("updated_at",{ascending:false}).order("id",{ascending:true}).limit(100);
  const search = query.search.trim().toUpperCase();
  if (/^\d{1,9}$/.test(search)) list = list.eq("signal_number",Number(search));
  else if (/^[A-Z0-9./_-]{2,24}$/.test(search)) list = list.eq("asset",search);
  else if (search) return {error:"Pesquisa inválida",operations:[],selected:null,fact:null,revisions:[],schemaReady:false,draft:null};
  const [ops,chosen,ready] = await Promise.all([
    list,
    isUuid(query.operation) ? db.from("elite_operations").select(opFields).eq("id",query.operation).maybeSingle() : Promise.resolve({data:null,error:null}),
    db.from("elite_research_fact_view").select("operation_id",{head:true,count:"exact"}).limit(1),
  ]);
  const schemaReady = !ready.error;
  if (ops.error || chosen.error) return {error:"Não foi possível consultar as operações.",operations:[],selected:null,fact:null,revisions:[],schemaReady,draft:null};
  const selected = chosen.data?.status==="closed" ? chosen.data : null;
  const operations = ops.data ?? [];
  if (!schemaReady) return {error:null,operations,selected,fact:null,revisions:[],schemaReady,draft:null};
  const [factResult,revisionResult] = selected ? await Promise.all([
    db.from("elite_research_fact_view").select(factFields).eq("operation_id",selected.id).maybeSingle(),
    db.from("elite_research_fact_revisions").select("revision,recorded_at").eq("operation_id",selected.id).order("revision",{ascending:false}).limit(20),
  ]) : [{data:null,error:null},{data:[],error:null}];
  if (factResult.error || revisionResult.error) return {error:"Não foi possível consultar a revisão selecionada.",operations,selected,fact:null,revisions:[],schemaReady,draft:null};
  // Single bounded request, avoid hidden truncation or falsely claiming complete coverage.
  // If more than 1000 facts match, require a smaller period until a certified snapshot is implemented.
  const response = await db.from("elite_research_fact_view").select(factFields,{count:"exact"})
    .gte("closed_on",query.bounds.from).lte("closed_on",query.bounds.to)
    .order("operation_id").range(0,999);
  const rows=response.data??[];
  const reportError=Boolean(response.error)||response.count!==rows.length;
  const draft = reportError ? null : summarizeVerified(rows.map(f=>({...f,operation:{asset:f.current_asset,status:f.current_status,updated_at:f.current_version,show_public:f.show_public}})),query.bounds);
  return {error:reportError?"Consulta incompleta; nenhum total foi produzido.":null,operations,selected,fact:factResult.data,revisions:revisionResult.data??[],schemaReady,draft};
}
