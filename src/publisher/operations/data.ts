import "server-only";
import { getPublisherPageSession } from "../supabase/server";
import {allowedTab,pageFor,workFocus,exactWorkKey,type Snapshot} from "./model";
type Query=Record<string,string|string[]|undefined>;
const item=(q:Query,k:string)=>typeof q[k]==="string"?(q[k] as string).slice(0,100)||null:null;
export async function loadOperations(q:Query):Promise<Snapshot|null>{
 const {user,supabase,profile}=await getPublisherPageSession();if(!user||!supabase)return null;
 try{
 const date=(k:string)=>{const v=item(q,k);return v&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v+"T00:00:00-03:00":null;};
 const tab=allowedTab(item(q,"opsTab"),profile?.role==="admin");
 const page=pageFor(q,tab);
 const owner=item(q,"owner");
 const params={p_module:item(q,"module"),p_locale:item(q,"locale"),p_status:item(q,"status"),p_search:item(q,"q"),p_page:page,p_from:date("from"),p_to:date("to"),p_owner:owner&&/^[0-9a-f-]{36}$/i.test(owner)?owner:null,p_network:item(q,"network"),p_format:item(q,"format"),p_dest_status:item(q,"destStatus")};
 // The pre-v2 read-only schema remains supported. Fall back only for an
 // absent function, never for access, validation, network or other errors.
 let r=await supabase.rpc("vi_ops_snapshot_v3",{...params,p_view:tab,p_focus:tab==="work"?workFocus(q.focus):"all",p_work_key:tab==="work"?exactWorkKey(q.workKey):null});
 if(r.error&&["PGRST202","42883"].includes(r.error.code))r=await supabase.rpc("vi_ops_snapshot_v2",{...params,p_view:tab});
 let scoped=true;
 if(r.error&&["PGRST202","42883"].includes(r.error.code)){scoped=false;r=await supabase.rpc("vi_ops_snapshot",params);}
 if(r.error||!r.data||!Array.isArray(r.data.work)||!Array.isArray(r.data.destinations))return null;
 return {...r.data,view_scope:scoped?tab:undefined,write_enabled:r.data.write_enabled&&process.env.VI_OPS_WRITE_ENABLED==="1"} as Snapshot;
 }catch{return null;}
}
