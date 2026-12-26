import { resolveAnalyticsRange } from "../periods";
export const SEARCH_CONSOLE_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const SEARCH_CONSOLE_PROPERTIES = ["sc-domain:varejoinvestidor.com","https://www.varejoinvestidor.com/"] as const;
export const ARTICLE_PAGE_REGEX = "^https://(www\\.)?varejoinvestidor\\.com(/([a-z]{2,3}))?/artigos/[^/?#]+$";
export type SearchMetrics = {clicks:number;impressions:number;ctr:number;position:number|null};
export type SearchConsoleData = {state:"unconfigured"|"unavailable"|"today"|"ready";start?:string;end?:string;site?:SearchMetrics;articles?:SearchMetrics};
export function searchConsoleRange(period: string|undefined, now=new Date()) {
  const range=resolveAnalyticsRange(period,now);
  if(range.key==="today") return null;
  // Search Console reports Pacific dates. Use complete days and exclude the latest 3 days.
  const date = new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
  const end = new Date(`${date}T00:00:00Z`); end.setUTCDate(end.getUTCDate()-3);
  const days=Number.parseInt(range.key,10);
  const start=new Date(end);start.setUTCDate(start.getUTCDate()-days+1);
  return {start:start.toISOString().slice(0,10),end:end.toISOString().slice(0,10)};
}
export function searchConsoleQuery(start:string,end:string,articles=false) {
  return {startDate:start,endDate:end,type:"web",dataState:"final",aggregationType:"auto",rowLimit:1,
    ...(articles?{dimensionFilterGroups:[{groupType:"and",filters:[{dimension:"page",operator:"includingRegex",expression:ARTICLE_PAGE_REGEX}]}]}:{})};
}
export function parseSearchConsoleMetrics(data: unknown):SearchMetrics|null {
  if(!data||typeof data!=="object"||Array.isArray(data)) return null;
  const rows=(data as {rows?:unknown}).rows;
  // A missing row does not prove zero demand or complete coverage.
  if(!Array.isArray(rows)||rows.length!==1||!rows[0]||typeof rows[0]!=="object")return null;
  const r=rows[0] as Record<string,unknown>;
  const {clicks,impressions,ctr,position}=r;
  if(typeof clicks!=="number"||!Number.isSafeInteger(clicks)||clicks<0||typeof impressions!=="number"||!Number.isSafeInteger(impressions)||impressions<clicks||typeof ctr!=="number"||!Number.isFinite(ctr)||ctr<0||ctr>1||typeof position!=="number"||!Number.isFinite(position)||position<0)return null;
  return {clicks,impressions,ctr,position:impressions>0&&position>0?position:null};
}
