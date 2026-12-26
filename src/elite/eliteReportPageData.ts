import type { ElitePublicData, EliteSourceStatus } from "./publicEliteSnapshot";
import { protectElitePublicOperation } from "./publicEliteSnapshot";
import type { HubOperation } from "./mapToHub";
import { compactEliteHistory } from "./compactEliteHistory";
import { ELITE_PUBLIC_OPS_PAGE_SIZE } from "./constants";
import { yearFromReportMonth } from "./yearlyHubAggregates";
import { projectEliteResearch } from "./reportPreview.mjs";

export type ClosedFilters = {year:string;month:string;asset:string;direction:string};
export const ALL_CLOSED_FILTERS:ClosedFilters={year:"Todos",month:"Todos",asset:"Todos",direction:"Todos"};
export type EliteClosedPage = {slice:HubOperation[];page:number;totalPages:number;total:number;source:EliteSourceStatus};
export type EliteReportOverview = {
  closed:EliteClosedPage;
  filters:{years:string[];months:string[];assets:string[]};
  years:number[];
  yearOperationPips:Record<number,number>;
  projection:ReturnType<typeof projectEliteResearch>|null;
};
export type EliteReportPageData=ElitePublicData & {overview:EliteReportOverview};

export function parseClosedFilters(params:URLSearchParams):{filters:ClosedFilters;page:number}|null {
  const rawPage=params.get("page")??"1";
  if (!/^\d{1,6}$/.test(rawPage) || Number(rawPage)<1) return null;
  const filters={...ALL_CLOSED_FILTERS};
  for(const key of Object.keys(filters) as (keyof ClosedFilters)[]){
    const value=params.get(key);
    if(value===null || value==="Todos")continue;
    if(!value || value.length>64 || /[\u0000-\u001f]/.test(value))return null;
    if(key==="year" && !/^\d{4}$/.test(value))return null;
    if(key==="direction" && value!=="Compra" && value!=="Venda")return null;
    filters[key]=value;
  }
  return {filters,page:Number(rawPage)};
}

export function pageClosedOperations(data:ElitePublicData,filters=ALL_CLOSED_FILTERS,page=1):EliteClosedPage{
  const rows=data.completedOperations.filter(op=>{
    const [month,year]=op.reportMonth.split("/");
    return (filters.year==="Todos"||filters.year===year) && (filters.month==="Todos"||filters.month===month)
      && (filters.asset==="Todos"||filters.asset===op.asset) && (filters.direction==="Todos"||filters.direction===op.direction);
  }).sort((a,b)=>(b.signalNumber??0)-(a.signalNumber??0)||b.date.localeCompare(a.date));
  const total=rows.length,totalPages=Math.max(1,Math.ceil(total/ELITE_PUBLIC_OPS_PAGE_SIZE));
  const safePage=Math.min(totalPages,Math.max(1,page));
  return {slice:rows.slice((safePage-1)*ELITE_PUBLIC_OPS_PAGE_SIZE,safePage*ELITE_PUBLIC_OPS_PAGE_SIZE).map(protectElitePublicOperation),page:safePage,totalPages,total,source:data.source};
}

export function buildEliteReportPageData(data:ElitePublicData):EliteReportPageData {
  const compact=compactEliteHistory(data);
  const years=new Set(data.monthly.map(m=>m.year)); const filters={years:new Set<string>(),months:new Set<string>(),assets:new Set<string>()};
  const yearOperationPips:Record<number,number>={};
  for(const op of data.completedOperations){
    const [month,year]=op.reportMonth.split("/");
    if(month)filters.months.add(month); if(year)filters.years.add(year); filters.assets.add(op.asset);
    const parsed=yearFromReportMonth(op.reportMonth);if(parsed!==null)years.add(parsed);
    // Match getYearSummary's legacy exact year split and sum, without changing historical units.
    if(year&&Number.isFinite(Number(year)))yearOperationPips[Number(year)]=(yearOperationPips[Number(year)]??0)+(op.pips??0);
  }
  let projection:null|ReturnType<typeof projectEliteResearch>=null;
  try{projection=projectEliteResearch(data)}catch{}
  return {
    ...compact,
    ...(data.source.state==="current"?{activeOperations:data.activeOperations?.map(protectElitePublicOperation),traderPerformance:data.traderPerformance,trend:data.trend}:{}),
    overview:{closed:pageClosedOperations(data),filters:{years:[...filters.years],months:[...filters.months],assets:[...filters.assets]},years:[...years].sort((a,b)=>a-b),yearOperationPips,projection},
  };
}
