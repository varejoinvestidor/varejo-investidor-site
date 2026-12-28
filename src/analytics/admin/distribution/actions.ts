"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getPublisherSession } from "../../../publisher/supabase/server";
import { ADMIN_PREVIEW_COOKIE,effectiveAdminFunction } from "../../../publisher/admin/access";
import { parseManifest } from "./model";

export type ImportResult={ok:true;inserted:number;repeated:number}|{ok:false;message:string};
export async function importDistributionManifest(value:unknown):Promise<ImportResult>{
  const {supabase,user,profile}=await getPublisherSession();
  if(!supabase||!user||profile?.role!=="admin"||effectiveAdminFunction(profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe")
    return {ok:false,message:"Acesso restrito à direção."};
  if(process.env.VI_DISTRIBUTION_IMPORT_ENABLED!=="1")return {ok:false,message:"Importação desligada. A prévia local permanece disponível."};
  const parsed=parseManifest(value);
  if(parsed.errors.length)return {ok:false,message:"Manifesto inválido. Nenhuma observação gravada."};
  // The database validates all fields again, checks gate + role and performs atomic insert-only dedup.
  try{
    const {data,error}=await supabase.rpc("vi_distribution_import",{p_records:parsed.records});
    if(error)return {ok:false,message:"Importação recusada pelo banco. Nenhuma gravação confirmada; confira o gate e a origem antes de repetir."};
    const inserted=data?.inserted,repeated=data?.repeated;
    if(!Number.isSafeInteger(inserted)||inserted<0||!Number.isSafeInteger(repeated)||repeated<0||inserted+repeated!==parsed.records.length)
      return {ok:false,message:"Resposta não conciliada. Verifique as observações antes de repetir."};
    revalidatePath("/admin/distribuicao");
    return {ok:true,inserted,repeated:repeated+parsed.repeated};
  }catch{return {ok:false,message:"Resposta não conciliada. Não repita sem verificar a projeção."};}
}
