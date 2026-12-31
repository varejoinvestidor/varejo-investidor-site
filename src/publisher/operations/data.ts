import "server-only";
import { getPublisherPageSession } from "../supabase/server";
import type { Snapshot } from "./model";
type Query=Record<string,string|string[]|undefined>;
const item=(q:Query,k:string)=>typeof q[k]==="string"?(q[k] as string).slice(0,100)||null:null;
export async function loadOperations(q:Query):Promise<Snapshot|null>{
 const {user,supabase}=await getPublisherPageSession();if(!user||!supabase)return null;
 try{
 const date=(k:string)=>{const v=item(q,k);return v&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v+"T00:00:00-03:00":null;};
 const page=Math.max(1,Math.min(10000,Number(item(q,"opsPage"))||1));
 const owner=item(q,"owner");
 const r=await supabase.rpc("vi_ops_snapshot",{p_module:item(q,"module"),p_locale:item(q,"locale"),p_status:item(q,"status"),p_search:item(q,"q"),p_page:page,p_from:date("from"),p_to:date("to"),p_owner:owner&&/^[0-9a-f-]{36}$/i.test(owner)?owner:null,p_network:item(q,"network"),p_format:item(q,"format"),p_dest_status:item(q,"destStatus")});
 if(r.error||!r.data||!Array.isArray(r.data.work)||!Array.isArray(r.data.destinations))return null;
 return {...r.data,write_enabled:r.data.write_enabled&&process.env.VI_OPS_WRITE_ENABLED==="1"} as Snapshot;
 }catch{return null;}
}
