"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isUuid, RESEARCH_PATH, researchSession, stagingWritesEnabled } from "./adminData";
import { validateFact } from "./periods.mjs";

export async function saveEliteVerifiedFact(form: FormData): Promise<void> {
  const session = await researchSession();
  if (!session || !stagingWritesEnabled()) redirect(RESEARCH_PATH+"?notice=disabled");
  const operation=String(form.get("operation")??"");
  const version=String(form.get("version")??"");
  const revision=String(form.get("revision")??"");
  if (!isUuid(operation) || !/^\d{1,9}$/.test(revision)||!version||form.get("confirm")!=="on") redirect(RESEARCH_PATH+"?notice=invalid");
  const parsed=validateFact(Object.fromEntries(form.entries()));
  const back=RESEARCH_PATH+"?operation="+encodeURIComponent(operation);
  if (!parsed.ok || !parsed.value) redirect(back+"&notice=invalid");
  const v=parsed.value;
  const {error}=await session.supabase.rpc("save_elite_research_fact",{
    p_operation_id:operation,p_expected_operation_version:version,p_expected_revision:Number(revision),
    p_market:v.market,p_venue:v.venue,p_closed_on:v.closed_on,p_value:v.value,p_unit:v.unit,p_currency:v.currency,
    p_source_kind:v.source_kind,p_evidence_ref:v.evidence_ref,
  });
  if(error) redirect(back+"&notice="+(error.code==="40001"?"changed":"failed"));
  revalidatePath(RESEARCH_PATH);
  redirect(back+"&notice=saved");
}
