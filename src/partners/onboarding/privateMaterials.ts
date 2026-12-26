import "server-only";
import {createPublisherServiceClient} from "../../publisher/supabase/service";

// Call only after an independently verified member release or admin gate.
// No public bucket, URL, signed bearer URL, repository PDF, or client credential.
export const MATERIAL_BUCKET = "partners-private";
export const getPrivateMaterial = async (key: string): Promise<Blob|null> => {
 const db=createPublisherServiceClient();
 if(!db)return null;
 const {data,error}=await db.storage.from(MATERIAL_BUCKET).download(key);
 return error||!data?null:data;
};
export type PortalPrompt={id:number;title:string;text:string};
export type PortalConfig={prompts:PortalPrompt[];groupUrl:string|null};
export async function getPrivatePortalConfig(locale?:string):Promise<PortalConfig|null>{
 try {
  const file=await getPrivateMaterial("release/v1/portal-config.json");
  if(!file)return null;
  const v=JSON.parse(await file.text());
  if(!Array.isArray(v.prompts)||v.prompts.length!==10||!v.prompts.every((x:PortalPrompt)=>Number.isInteger(x.id)&&typeof x.title==="string"&&typeof x.text==="string"))return null;
  // Only the confirmed group for the approved account's own language is exposed.
  // No fallback to another language and no URLs for groups still in preparation.
  const lang=locale?.split("-")[0].toLowerCase();
  let groupUrl:string|null=null;
  const candidate=lang&&Object.prototype.hasOwnProperty.call(v.groups??{},lang)?v.groups[lang]:null;
  if(candidate){
   const url=new URL(candidate);
   if(url.protocol!=="https:"||url.hostname!=="chat.whatsapp.com"||url.username||url.password||url.search||url.hash)return null;
   groupUrl=url.href;
  }
  return {prompts:v.prompts.map((x:PortalPrompt)=>({id:x.id,title:x.title,text:x.text})),groupUrl};
 }catch{return null;}
}
