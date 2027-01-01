"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getPublisherSession } from "../supabase/server";
import { ADMIN_PREVIEW_COOKIE,effectiveAdminFunction } from "../admin/access";
export type OpsResult={ok:boolean;message:string};
export async function opsCommand(action:string,target:string,expected:number|null,payload:Record<string,unknown>,operation:string):Promise<OpsResult>{
 const s=await getPublisherSession();
 if(!s.user||!s.supabase||process.env.VI_OPS_WRITE_ENABLED!=="1")return {ok:false,message:"Alterações operacionais desativadas."};
 if(s.profile?(s.profile.role!=="admin"||effectiveAdminFunction(s.profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe"):process.env.VI_EDITORIAL_ACCESS_ENABLED!=="1")return {ok:false,message:"Acesso restrito."};
 if(target.length>600||JSON.stringify(payload).length>32000||!(/^[0-9a-f-]{36}$/i.test(operation)))return {ok:false,message:"Entrada inválida."};
 try{
 const r=await s.supabase.rpc("vi_ops_command",{p_action:action,p_target:target,p_expected:expected,p_payload:payload,p_operation:operation});
 if(r.error||!r.data?.ok)return {ok:false,message:"Alteração recusada ou resposta incerta. Atualize e concilie antes de repetir."};
 revalidatePath("/admin/operacoes");revalidatePath("/admin/editorial");return {ok:true,message:r.data.repeated?"Operação já registrada.":"Registro atualizado. Nenhuma publicação foi disparada."};
 }catch{return {ok:false,message:"Resposta incerta. Concilie antes de repetir."};}
}

export async function opsImport(records:unknown,preview:boolean,digest:string|null,operation:string):Promise<OpsResult&{digest?:string;inserted?:number;repeated?:number}>{
 const s=await getPublisherSession();
 if(!s.user||!s.supabase||s.profile?.role!=="admin"||effectiveAdminFunction(s.profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe"||process.env.VI_OPS_WRITE_ENABLED!=="1")return {ok:false,message:"Importação desativada."};
 if(!Array.isArray(records)||records.length<1||records.length>100||JSON.stringify(records).length>500000)return {ok:false,message:"Manifesto inválido."};
 try{
 const r=await s.supabase.rpc("vi_ops_import_work",{p_records:records,p_preview:preview,p_digest:digest,p_operation:operation});
 if(r.error||!r.data?.digest)return {ok:false,message:"Lote recusado. Valide chaves, responsáveis, origem e campos obrigatórios."};
 if(!preview)revalidatePath("/admin/operacoes");
 return {ok:true,message:preview?"Prévia isolada. Nenhuma alteração gravada.":"Lote importado sem sobrescrever trabalhos existentes.",digest:r.data.digest,inserted:r.data.inserted,repeated:r.data.repeated};
 }catch{return {ok:false,message:"Resposta incerta. Confira o inventário antes de repetir."};}
}

export async function opsReconcile(records:unknown,preview:boolean,digest:string|null,operation:string):Promise<OpsResult&{digest?:string;updated?:number;repeated?:number;total?:number}>{
 const s=await getPublisherSession();
 if(!s.user||!s.supabase||s.profile?.role!=="admin"||effectiveAdminFunction(s.profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe"||process.env.VI_OPS_WRITE_ENABLED!=="1")return {ok:false,message:"Conciliação desativada."};
 if(!Array.isArray(records)||records.length<1||records.length>100||JSON.stringify(records).length>500000||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(operation)))return {ok:false,message:"Manifesto inválido."};
 try{
 const r=await s.supabase.rpc("vi_ops_reconcile_work",{p_records:records,p_preview:preview,p_digest:digest,p_operation:operation});
 if(r.error||!r.data?.digest)return {ok:false,message:"Lote recusado. Confira as versões, evidências, chaves existentes e dependências; nenhuma aplicação parcial."};
 if(!preview){revalidatePath("/admin/operacoes");revalidatePath("/admin/editorial");}
 return {ok:true,message:preview?"Prévia validada em transação revertida; nada gravado.":"Conciliação registrada. Nenhuma publicação ou concessão foi executada.",digest:r.data.digest,updated:r.data.updated,repeated:r.data.repeated,total:r.data.total};
 }catch{return {ok:false,message:"Resposta incerta. Confira os registros e o histórico antes de repetir."};}
}
