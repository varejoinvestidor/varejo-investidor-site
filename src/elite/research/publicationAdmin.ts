import "server-only";
import { cookies } from "next/headers";
import { getPublisherSession } from "../../publisher/supabase/server";
import { accessDecision, ADMIN_PREVIEW_COOKIE } from "../../publisher/admin/access";
import { validDate, saoPauloToday } from "./periods.mjs";
export const PUBLICATION_PATH="/admin/relatorio-elite/research/publicar";
export function publicationWriteEnabled(){
  return process.env.VERCEL_ENV==="preview" && process.env.ELITE_RESEARCH_PUBLISH_WRITE==="true";
}
export function validPeriod(kind:string,anchor:string){
  return ["day","week","month"].includes(kind)&&validDate(anchor)&&anchor>="2018-01-01"&&anchor<=saoPauloToday();
}
export async function publicationSession(){
  const s=await getPublisherSession();
  if(!s.user||!s.supabase||s.profile?.role!=="admin"||!accessDecision(PUBLICATION_PATH,s.profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value).allowed)return null;
  return s.supabase;
}
