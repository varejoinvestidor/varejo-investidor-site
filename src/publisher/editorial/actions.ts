"use server";
import {cookies} from "next/headers";
import {revalidatePath} from "next/cache";
import {getPublisherSession} from "../supabase/server";
import {createPublisherServiceClient} from "../supabase/service";
import {requireAdminPassword} from "../admin/adminAuth";
import {ADMIN_PREVIEW_COOKIE,effectiveAdminFunction} from "../admin/access";
import {canManageEditorial,parseEditorialScopes,EDITORIAL_PATH,EDITORIAL_ACCESS_PATH} from "./policy";
import {parseVideoHoldRequest} from "./videoChecklistModel";

type Result={ok:boolean;message:string;id?:string};
const fail=(message="Acesso ou operação não autorizada."):Result=>({ok:false,message});
const val=(form:FormData,name:string)=>String(form.get(name)??"").trim();
async function agentSession(){
 const s=await getPublisherSession();
 return s.supabase&&s.user&&!s.profile&&process.env.VI_EDITORIAL_ACCESS_ENABLED==="1"?s:null;
}
async function directionSession(){
 const s=await getPublisherSession();
 return s.supabase&&s.user&&s.profile&&canManageEditorial(s.profile.role,effectiveAdminFunction(s.profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value))?s:null;
}
export async function recordEditorialReceipt(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await agentSession(); if(!s?.supabase)return fail();
 try{
  const {error}=await s.supabase.rpc("vi_editorial_record_receipt",{p_identity:val(form,"identity"),p_expected:val(form,"expected"),
   p_receipt:val(form,"receipt")||null,p_permalink:val(form,"permalink")||null,p_observed:new Date().toISOString(),p_operation_key:val(form,"operation")});
  if(error)return fail("Recibo não gravado ou resposta incerta. Concilie o destino e a Central antes de repetir.");
  revalidatePath(EDITORIAL_PATH);revalidatePath("/admin/distribuicao");
  return {ok:true,message:"Recibo registrado; aguarda conferência independente."};
 }catch{return fail("Resposta incerta. Confira a Central antes de repetir.");}
}
export async function saveEditorialArticle(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await agentSession();if(!s?.supabase)return fail();
 try{
  const {data,error}=await s.supabase.rpc("vi_editorial_save_article",{p_id:val(form,"id")||null,p_expected:val(form,"expected")||null,
   p_locale:val(form,"locale"),p_slug:val(form,"slug"),p_title:val(form,"title"),p_subtitle:val(form,"subtitle"),p_excerpt:val(form,"excerpt"),
   p_body:val(form,"body"),p_review:form.get("review")==="yes",p_operation_key:val(form,"operation")});
  if(error||!data?.id)return fail("Artigo não gravado ou resposta incerta. Confira a versão na Central antes de repetir.");
  revalidatePath(EDITORIAL_PATH);revalidatePath("/admin/artigos");
  return {ok:true,message:"Artigo preparado no Publisher. A direção revisa e publica.",id:String(data.id)};
 }catch{return fail("Resposta incerta. Confira o Publisher antes de repetir.");}
}
export async function configureEditorialAgent(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s?.supabase||process.env.VI_EDITORIAL_ACCESS_ENABLED!=="1")return fail();
 const auth=await requireAdminPassword(val(form,"adminPassword"));if(!auth.ok)return fail(auth.error);
 try{
  const scopes=parseEditorialScopes(val(form,"scopes"));
  const {data,error}=await s.supabase.rpc("vi_editorial_configure",{p_user:val(form,"userId"),p_label:val(form,"label"),p_enabled:form.get("enabled")==="yes",p_scopes:scopes,p_operation_key:val(form,"operation")});
  if(error||!data?.ok)return fail("Alteração recusada ou incerta. Confira os acessos antes de repetir.");
  revalidatePath(EDITORIAL_ACCESS_PATH);
  return {ok:true,message:"A aprovação e os escopos foram registrados."};
 }catch{return fail("Escopos inválidos ou resposta incerta.");}
}
/** Creates only Auth identity, with NO Publisher profile and NO editorial grant. Approval is separate. */
export async function inviteEditorialIdentity(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s||process.env.VI_EDITORIAL_ACCESS_ENABLED!=="1")return fail();
 const auth=await requireAdminPassword(val(form,"adminPassword"));if(!auth.ok)return fail(auth.error);
 const email=val(form,"email").toLowerCase();if(email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("E-mail inválido.");
 const service=createPublisherServiceClient();if(!service)return fail("Convite indisponível.");
 // This path is deliberately limited to new identities. No assignment on an existing identity,
 // no user metadata roles, no profile upsert and no credentials shared.
 const {data,error}=await service.auth.admin.inviteUserByEmail(email,{redirectTo:"https://www.varejoinvestidor.com/auth/callback?next=/admin/editorial"});
 if(error||!data.user?.id)return fail("Convite não confirmado. Confira a identidade antes de repetir; nenhum acesso foi atribuído.");
 return {ok:true,message:"Convite criado sem acesso. Use o ID abaixo para aprovar escopos.",id:data.user.id};
}
export async function importVideoChecklist(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s?.supabase||process.env.VI_DISTRIBUTION_IMPORT_ENABLED!=="1")return fail();
 try{
 const manifest=JSON.parse(val(form,"manifest"));const {data,error}=await s.supabase.rpc("vi_video_import",{p_manifest:manifest,p_operation:val(form,"operation")});
 if(error)return fail("Importação recusada ou incerta. Concilie antes de repetir.");
 revalidatePath("/admin/distribuicao"); return {ok:true,message:"Inventário registrado: "+data.inserted+" novos, "+data.repeated+" já existentes."};
 }catch{return fail("Entrada inválida ou resposta incerta.");}
}
export async function recordVideoChecklistReceipt(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await agentSession()??(process.env.VI_DISTRIBUTION_IMPORT_ENABLED==="1"?await directionSession():null);if(!s?.supabase||form.get("exactVersion")!=="yes")return fail();
 try{
 const {error}=await s.supabase.rpc("vi_video_record_receipt",{p_edition:val(form,"edition"),p_network:val(form,"network"),p_expected:val(form,"expected"),p_receipt:val(form,"receipt")||null,p_permalink:val(form,"permalink")||null,p_operation:val(form,"operation")});
 if(error)return fail("Recibo recusado ou incerto. Concilie antes de repetir.");
 revalidatePath(EDITORIAL_PATH);revalidatePath("/admin/distribuicao");return {ok:true,message:"Recibo registrado, não confirmado independentemente."};
 }catch{return fail("Resposta incerta. Concilie antes de repetir.");}
}
export async function confirmVideoChecklistReceipt(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s?.supabase||process.env.VI_DISTRIBUTION_IMPORT_ENABLED!=="1"||form.get("nativeVerified")!=="yes")return fail();
 try{
 const {error}=await s.supabase.rpc("vi_video_confirm_receipt",{p_edition:val(form,"edition"),p_network:val(form,"network"),p_expected:val(form,"expected"),p_operation:val(form,"operation")});
 if(error)return fail("Confirmação recusada ou incerta. Concilie antes de repetir.");
 revalidatePath("/admin/distribuicao");return {ok:true,message:"Verificação independente registrada."};
 }catch{return fail("Resposta incerta. Concilie antes de repetir.");}
}
export async function assignVideoChecklistAccount(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s?.supabase||process.env.VI_DISTRIBUTION_IMPORT_ENABLED!=="1"||form.get("nativeVerified")!=="yes")return fail();
 try{
 const {error}=await s.supabase.rpc("vi_video_assign_account",{p_edition:val(form,"edition"),p_network:val(form,"network"),p_expected:val(form,"expected"),p_account:val(form,"account"),p_operation:val(form,"operation")});
 if(error)return fail("Atribuição recusada ou incerta. Concilie antes de repetir.");
 revalidatePath("/admin/distribuicao");return {ok:true,message:"Conta atribuída sem alterar janela ou estado de evidência."};
 }catch{return fail("Resposta incerta. Concilie antes de repetir.");}
}
export async function recordVideoProduction(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s?.supabase||process.env.VI_DISTRIBUTION_IMPORT_ENABLED!=="1"||form.get("qaVerified")!=="yes")return fail();
 try{
 const sha=val(form,"sha");if(!/^[a-f0-9]{64}$/.test(sha))return fail("SHA-256 inválido.");
 const {error}=await s.supabase.rpc("vi_video_record_production",{p_edition:val(form,"edition"),p_expected_version:val(form,"expectedVersion"),p_expected_state:val(form,"expectedState"),p_expected_sha:val(form,"expectedSha")||null,p_version:"sha-"+sha.slice(0,16),p_sha:sha,p_operation:val(form,"operation")});
 if(error)return fail("Atualização recusada ou incerta. Concilie antes de repetir.");
 revalidatePath("/admin/distribuicao");return {ok:true,message:"Versão pronta registrada. Contas, recibos e estados de publicação permanecem intactos."};
 }catch{return fail("Resposta incerta. Concilie antes de repetir.");}
}

export async function recordVideoHold(_previous:Result|null,form:FormData):Promise<Result>{
 const s=await directionSession();if(!s?.supabase)return fail();
 const request=parseVideoHoldRequest(form);if(!request)return fail("Solicitação incompleta ou inválida.");
 const release=request.p_action==="video_release_hold";
 if(release&&process.env.VI_DISTRIBUTION_IMPORT_ENABLED!=="1")return fail("Liberação indisponível enquanto a autorização de distribuição estiver desativada.");
 try{
  const {data,error}=await s.supabase.rpc("vi_video_set_hold",request);
  if(error||!data?.ok)return fail("Operação recusada ou resposta incerta. Atualize a Central e confira a versão, o bloqueio e a evidência antes de repetir.");
  revalidatePath(EDITORIAL_PATH);revalidatePath("/admin/distribuicao");
  return {ok:true,message:data.repeated?"Operação já registrada. Confira o estado atualizado da edição.":release?"Liberação registrada após revisão. Nenhuma publicação foi enviada.":"Suspensão registrada. Comprovantes e publicações anteriores continuam preservados."};
 }catch{return fail("Resposta incerta. Confira o estado atualizado antes de repetir.");}
}
