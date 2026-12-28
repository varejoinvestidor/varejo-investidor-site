import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabaseAnonKey, requireSupabaseUrl } from "../../src/publisher/env";
import { CATALOG_LIMIT,normalizeCatalogQuery,renderCatalog,validCatalogRow } from "../../src/elite/research/catalog.mjs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
export async function GET(req:Request){
 const params=normalizeCatalogQuery(new URL(req.url).searchParams);
 const unavailable=()=>new Response(renderCatalog({...params,rows:[],state:"unavailable"}),{status:503,headers});
 if(!isSupabaseConfigured())return unavailable();
 try{
   const db=createClient(requireSupabaseUrl(),requireSupabaseAnonKey(),{auth:{persistSession:false,autoRefreshToken:false}});
   let q=db.from("elite_research_publications").select("id,period_kind,start_on,end_on,edition,published_at");
   if(params.kind!=="all")q=q.eq("period_kind",params.kind);
   // Stable ordering including UUID as a tie-breaker. Return only public edition metadata.
   const start=(params.page-1)*CATALOG_LIMIT;
   const {data,error}=await q.order("end_on",{ascending:false}).order("published_at",{ascending:false}).order("id",{ascending:false}).range(start,start+CATALOG_LIMIT);
   if(error||!data||!data.every(validCatalogRow))return unavailable();
   return new Response(renderCatalog({...params,rows:data.slice(0,CATALOG_LIMIT),hasNext:data.length>CATALOG_LIMIT}),{headers});
 }catch{return unavailable();}
}
