import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured,requireSupabaseUrl,requireSupabaseAnonKey } from "../../../src/publisher/env";
import { editionLocale,renderEdition,validEdition,uuid } from "../../../src/elite/research/edition.mjs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
export async function GET(req:Request,{params}:{params:{id:string}}){
 if(!uuid(params.id))return new Response("Not found",{status:404,headers});
 if(!isSupabaseConfigured())return new Response("Unavailable",{status:503,headers});
 try{
  // Public, anon key only. Query the intentionally public, immutable snapshot table.
  const db=createClient(requireSupabaseUrl(),requireSupabaseAnonKey(),{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await db.from("elite_research_publications").select("id,period_kind,start_on,end_on,edition,published_at,payload").eq("id",params.id).maybeSingle();
  if(error)return new Response("Unavailable",{status:503,headers});
  if(!data)return new Response("Not found",{status:404,headers});
  if(!validEdition(data))return new Response("Unavailable",{status:503,headers});
  const latest=await db.from("elite_research_publications").select("id").eq("period_kind",data.period_kind).eq("start_on",data.start_on).eq("end_on",data.end_on).order("edition",{ascending:false}).limit(1).maybeSingle();
  if(latest.error)return new Response("Unavailable",{status:503,headers});
  const query=new URL(req.url).searchParams;
  const lang=editionLocale(query.get("lang"));
  return new Response(renderEdition(data,lang,{latestId:latest.data?.id??null,market:query.get("market"),shareOrigin:process.env.VERCEL_ENV==="production"?"https://www.varejoinvestidor.com":null}),{headers});
 }catch{return new Response("Unavailable",{status:503,headers});}
}
