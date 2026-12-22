import { resolveAnalyticsRange } from "../periods";
import { MEASUREMENT_ACTIONS, MEASUREMENT_LOCALES } from "../measurementProtocol";
import { VISIT_MEDIA, VISIT_SOURCES, VISIT_CAMPAIGNS } from "../visitPreparation";

export const CONSENT_DISCLOSURE_THRESHOLD = 5;
const provinces = new Set(["cdn","timezone","locale","unknown"]);
const allowedSource = new Set<string>(VISIT_SOURCES);
const allowedMedia = new Set<string>(VISIT_MEDIA);
const allowedCampaign = new Set<string>(VISIT_CAMPAIGNS);
const allowedAction = new Set<string>(MEASUREMENT_ACTIONS);
type Row = Record<string,unknown>;
type ConsentSummary = {
  visits: number | null;
  consentedPageViews: number;
  allPageViews: number;
};
type Country = { code:string|null; provenance:string; visits:number };
type Campaign = { source:string|null; medium:string|null; campaign:string|null; visits:number };
type Action = { action:string; clicks:number; visits:number };
type Breakdown = { countries:Country[]; locales:{locale:string;visits:number}[]; campaigns:Campaign[]; actions:Action[] };
type RpcName = "analytics_visit_summary_v2"|"analytics_visit_breakdown_v2";
type RpcArgs = {p_from:string;p_to:string};
export type ConsentRpc = (name:RpcName,args:RpcArgs)=>PromiseLike<{data:unknown;error:unknown}>;
export type ConsentPanelData = {
  state:"ready"|"suppressed"|"unavailable"|"period";
  label:string;
  summary:ConsentSummary|null;
  breakdown:Breakdown|null;
};

function row(value:unknown): Row|null {
  return value && typeof value==="object" && !Array.isArray(value) ? value as Row : null;
}
function number(value:unknown):number|null {
  const n=typeof value==="string" && /^\d{1,16}$/.test(value) ? Number(value) : value;
  return typeof n==="number" && Number.isSafeInteger(n) && n>=0 ? n : null;
}
function parseSummary(data:unknown) {
  const r=Array.isArray(data)&&data.length===1 ? row(data[0]) : null;
  if(!r) return null;
  const visits=r.observed_visits===null ? null : number(r.observed_visits);
  const consentedPageViews=number(r.tagged_page_views), allPageViews=number(r.all_page_views);
  if(consentedPageViews===null || allPageViews===null || consentedPageViews>allPageViews ||
     (visits===null ? !(r.observed_visits===null && consentedPageViews===0) : visits<1 || visits>consentedPageViews)) return null;
  return {visits,consentedPageViews,allPageViews};
}
function groupRows<T>(data:unknown,fn:(r:Row,v:number)=>T|null):T[]{
  if(!Array.isArray(data)) return [];
  return data.slice(0,24).flatMap(value=>{
    const r=row(value);
    if(!r) return [];
    const v=number(r.observed_visits);
    if(v===null||v<CONSENT_DISCLOSURE_THRESHOLD) return [];
    const result=fn(r,v);
    return result?[result]:[];
  });
}
function text(value:unknown,allowed:ReadonlySet<string>):string|null {
  return typeof value==="string"&&allowed.has(value)?value:null;
}
function parseBreakdown(data:unknown):Breakdown|null {
  const r=row(data);
  if(!r||!Array.isArray(r.countries)||!Array.isArray(r.utms)||!Array.isArray(r.actions)||!Array.isArray(r.locales)) return null;
  return {
    countries:groupRows(r.countries,(v,visits)=>{
      const provenance=text(v.provenance,provinces);
      const code=typeof v.country_code==="string"&&/^[A-Z]{2}$/.test(v.country_code)&&!["XX","ZZ"].includes(v.country_code)
        ? v.country_code:null;
      if(!provenance || (provenance==="unknown" ? v.country_code!==null : code===null)) return null;
      return {code,provenance,visits};
    }),
    locales:groupRows(r.locales,(v,visits)=>{const locale=text(v.locale,MEASUREMENT_LOCALES);return locale?{locale,visits}:null;}),
    campaigns:groupRows(r.utms,(v,visits)=>{
      const source=text(v.utm_source,allowedSource),medium=text(v.utm_medium,allowedMedia);
      const campaign=text(v.utm_campaign,allowedCampaign);
      if((v.utm_source!==null&&source===null)||(v.utm_medium!==null&&medium===null)||(v.utm_campaign!==null&&campaign===null)) return null;
      if(!source&&!medium&&!campaign) return null;
      return {source,medium,campaign,visits};
    }),
    actions:groupRows(r.actions,(v,visits)=>{
      const action=text(v.action,allowedAction),clicks=number(v.clicks);
      if(!action||clicks===null||clicks<visits) return null;
      return {action,clicks,visits};
    }),
  };
}

export async function readConsentPanel(period:string|undefined,rpc:ConsentRpc|null,now=new Date()):Promise<ConsentPanelData>{
  const range=resolveAnalyticsRange(period,now);
  const empty={label:range.label,summary:null,breakdown:null};
  if(range.key==="today") return {...empty,state:"period"};
  if(!rpc) return {...empty,state:"unavailable"};
  const args={p_from:range.from.toISOString(),p_to:range.to.toISOString()};
  try {
    const first=await rpc("analytics_visit_summary_v2",args);
    if(first.error) return {...empty,state:"unavailable"};
    const summary=parseSummary(first.data);
    if(!summary) return {...empty,state:"unavailable"};
    if(summary.visits===null||summary.visits<CONSENT_DISCLOSURE_THRESHOLD) {
      // Do not pass small cohorts to the renderer or call the breakdown RPC.
      return {...empty,state:"suppressed"};
    }
    try {
      const second=await rpc("analytics_visit_breakdown_v2",args);
      return {...empty,state:"ready",summary,breakdown:second.error?null:parseBreakdown(second.data)};
    } catch {
      return {...empty,state:"ready",summary};
    }
  } catch {
    return {...empty,state:"unavailable"};
  }
}
