import "server-only";
import { getPublisherPageSession } from "../../../publisher/supabase/server";
import { CONFLICTS, validateRecord, type CurrentPart, type RecordV1 } from "./model";

export type DistributionData = {
  state:"ready"|"unavailable"|"partial"; parts:CurrentPart[]; importEnabled:boolean; checkedAt:string;
};
const CAP=5000, CHUNK=500;
/** Read the passive projection with the user's ordinary RLS session. Never use a service client. */
export async function loadDistributionData(from:string,to:string):Promise<DistributionData>{
  const result:DistributionData={state:"unavailable",parts:[],importEnabled:false,checkedAt:new Date().toISOString()};
  const {supabase,user,profile}=await getPublisherPageSession();
  if(!supabase||!user||profile?.role!=="admin")return result;
  try{
    const gate=await supabase.from("vi_distribution_gate").select("import_enabled").eq("singleton",true).maybeSingle();
    result.importEnabled=!gate.error&&gate.data?.import_enabled===true&&process.env.VI_DISTRIBUTION_IMPORT_ENABLED==="1";
    let total:number|null=null;
    const identities=new Set<string>();
    for(let offset=0;offset<CAP;offset+=CHUNK) {
      const page=await supabase.from("vi_distribution_current")
      .select("identity_key,record,observation_count,conflict_codes",offset===0?{count:"exact"}:undefined)
      .gte("edition_at",from).lt("edition_at",to).order("edition_at",{ascending:false})
      .order("identity_key",{ascending:true}).range(offset,offset+CHUNK-1);
      if(page.error||!Array.isArray(page.data))return {...result,state:offset?"partial":"unavailable"};
      if(offset===0)total=page.count;
      for(const row of page.data){
        const {record}=validateRecord(row.record);
        const count=Number(row.observation_count);
        if(!record||typeof row.identity_key!=="string"||identities.has(row.identity_key)||!Number.isSafeInteger(count)||count<1||
          !Array.isArray(row.conflict_codes)||row.conflict_codes.some((x:unknown)=>typeof x!=="string"||!Object.prototype.hasOwnProperty.call(CONFLICTS,x))) {
          return {...result,state:"partial"};
        }
        identities.add(row.identity_key);
        result.parts.push({record:record as RecordV1,conflicts:row.conflict_codes,observations:count});
      }
      // A short page can result from PostgREST configuration. Exact-count mismatch is partial, not zero.
      if(page.data.length<CHUNK)return {...result,state:total!==null&&total===result.parts.length?"ready":"partial"};
    }
    return {...result,state:total===result.parts.length?"ready":"partial"};
  }catch{return {...result,state:result.parts.length?"partial":"unavailable",importEnabled:false};}
}
