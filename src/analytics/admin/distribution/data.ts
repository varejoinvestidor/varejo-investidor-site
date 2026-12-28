import "server-only";
import { getPublisherPageSession } from "../../../publisher/supabase/server";
import { parseReport,type CurrentPart,type DistributionReport,type Filters } from "./model";

export type DistributionData = {
  state:"ready"|"unavailable"|"partial"; parts:CurrentPart[]; importEnabled:boolean; checkedAt:string; report?:DistributionReport;
};
/** One RLS-aware read, full-period aggregates; bounded detail page. Never use a service client. */
export async function loadDistributionData(from:string,to:string,filters:Filters,page:number):Promise<DistributionData>{
  const result:DistributionData={state:"unavailable",parts:[],importEnabled:false,checkedAt:new Date().toISOString()};
  const {supabase,user,profile}=await getPublisherPageSession();
  if(!supabase||!user||profile?.role!=="admin")return result;
  try{
    const [gate,query]=await Promise.all([
      supabase.from("vi_distribution_gate").select("import_enabled").eq("singleton",true).maybeSingle(),
      supabase.rpc("vi_distribution_report",{p_from:from,p_to:to,p_filters:filters,p_page:page,p_limit:12})
    ]);
    result.importEnabled=!gate.error&&gate.data?.import_enabled===true&&process.env.VI_DISTRIBUTION_IMPORT_ENABLED==="1";
    if(query.error)return result;
    const report=parseReport(query.data);
    if(!report)return {...result,state:"partial"};
    return {...result,state:"ready",parts:report.parts,report};
  }catch{return {...result,importEnabled:false};}
}
