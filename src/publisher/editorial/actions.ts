"use server";
import {cookies} from "next/headers";
import {revalidatePath} from "next/cache";
import {getPublisherSession} from "../supabase/server";
import {createPublisherServiceClient} from "../supabase/service";
import {requireAdminPassword} from "../admin/adminAuth";
import {ADMIN_PREVIEW_COOKIE,effectiveAdminFunction} from "../admin/access";
import {canManageEditorial,parseEditorialScopes,EDITORIAL_PATH,EDITORIAL_ACCESS_PATH} from "./policy";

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
