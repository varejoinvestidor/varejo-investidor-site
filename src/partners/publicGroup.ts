import "server-only";
import {unstable_cache} from "next/cache";
import {createPublisherServiceClient} from "../publisher/supabase/service";
import {publicPtGroupUrl} from "./publicGroupPolicy";

// The owner explicitly requested the Portuguese invite on the public Partners page.
// Only the authorized single URL leaves the server; prompts, other countries, and
// internal materials remain private. Cache the projected public string, not the payload.
const loadPtGroup=unstable_cache(async()=>{
 try{
  const db=createPublisherServiceClient();
  if(!db)return null;
  const {data,error}=await db.storage.from("partners-private").download("release/v1/portal-config.json");
  if(error||!data)return null;
  return publicPtGroupUrl("pt",JSON.parse(await data.text()));
 }catch{return null;}
},["partners-public-group-pt-v1"],{revalidate:300});
export async function loadPublicPartnersGroup(locale:string){
 return locale==="pt"?loadPtGroup():null;
}
