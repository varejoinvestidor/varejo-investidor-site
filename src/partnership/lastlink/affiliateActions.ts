"use server";
import {createHash} from "node:crypto";
import {revalidatePath} from "next/cache";
import {partnershipDb} from "../db";
import {parseAffiliateCsv,affiliateCsvStats} from "./affiliateCsv";
import {prepareAffiliateSnapshot} from "./affiliatePrivacy";
export async function importLastlinkAffiliateCsv(form:FormData):Promise<{ok:true;message:string}|{ok:false;error:string}>{
 const gate=await partnershipDb(true);if(!gate.db||!gate.profile)return {ok:false,error:"Acesso restrito à direção."};
 const file=form.get("file"),date=String(form.get("source_date")??"");
 if(!(file instanceof File)||file.size>500000||file.size<1||!file.name.toLowerCase().endsWith(".csv"))return {ok:false,error:"Selecione a exportação CSV oficial da Lastlink (até 500 KB)."};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)return {ok:false,error:"Informe a data original da exportação."};
 try{
  const rows=parseAffiliateCsv(await file.text()),stats=affiliateCsvStats(rows);
  if(form.get("confirm")!=="yes")return {ok:true,message:`Prévia sem gravar: ${stats.records} vínculos; ${stats.distinctEmails} afiliados distintos; ${stats.active} ativos, ${stats.pending} pendentes e ${stats.inactive} inativos. Vendas históricas informadas: ${stats.sales}. Para guardar o retrato, selecione o mesmo arquivo e confirme.`};
  const canonical=JSON.stringify([...rows].sort((a,b)=>(a.email+"\0"+a.product).localeCompare(b.email+"\0"+b.product)));
  const fingerprint=createHash("sha256").update(date+"\n"+canonical).digest("hex");
  const privateRows=prepareAffiliateSnapshot(rows);
  const r=await gate.db.rpc("partners_import_lastlink_affiliates",{p_actor:gate.profile.id,p_fingerprint:fingerprint,p_source_date:date,p_rows:privateRows});
  if(r.error)return {ok:false,error:"Importação não realizada. Confira migração, data e permissões. Nenhum cadastro ou vínculo aprovado."};
  revalidatePath("/admin/partnership/lastlink/afiliados");
  return {ok:true,message:r.data?.created?`${stats.records} vínculos armazenados como retrato histórico, sem aprovar login ou alterar comissões.`:"Esse retrato já foi importado. Nenhum registro duplicado."};
 }catch(e){return {ok:false,error:e instanceof Error && /^(Arquivo acima|Cabeçalho diferente|Quantidade de registros|Registro inválido|Aspas)/.test(e.message)?e.message:"Arquivo inválido ou importação indisponível. Nenhum dado pessoal armazenado."};}
}
