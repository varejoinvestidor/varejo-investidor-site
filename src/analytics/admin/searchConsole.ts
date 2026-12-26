import "server-only";
import { unstable_cache } from "next/cache";
import { SEARCH_CONSOLE_PROPERTIES, SEARCH_CONSOLE_SCOPE, searchConsoleRange, searchConsoleQuery, parseSearchConsoleMetrics, type SearchConsoleData } from "./searchConsoleData";

function credentials() {
  const clientId=process.env.VI_GSC_CLIENT_ID?.trim(), clientSecret=process.env.VI_GSC_CLIENT_SECRET?.trim(), refreshToken=process.env.VI_GSC_REFRESH_TOKEN?.trim();
  const property=process.env.VI_GSC_PROPERTY?.trim()||SEARCH_CONSOLE_PROPERTIES[0];
  if(!clientId||!clientSecret||!refreshToken||!SEARCH_CONSOLE_PROPERTIES.some(p=>p===property))return null;
  return {clientId,clientSecret,refreshToken,property};
}
async function getToken(config:NonNullable<ReturnType<typeof credentials>>) {
  const response=await fetch("https://oauth2.googleapis.com/token",{method:"POST",cache:"no-store",signal:AbortSignal.timeout(4000),headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:config.clientId,client_secret:config.clientSecret,refresh_token:config.refreshToken,grant_type:"refresh_token",scope:SEARCH_CONSOLE_SCOPE})});
  if(!response.ok)throw Error("Search Console authentication unavailable");
  const data=await response.json() as {access_token?:unknown;scope?:unknown};
  if(typeof data.access_token!=="string"||!data.access_token|| (typeof data.scope==="string" && !data.scope.split(/\s+/).includes(SEARCH_CONSOLE_SCOPE)))throw Error("Search Console authorization unavailable");
  return data.access_token;
}
async function readMetrics(property:string,token:string,start:string,end:string,articles:boolean) {
  const response=await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`,{method:"POST",cache:"no-store",signal:AbortSignal.timeout(5000),headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(searchConsoleQuery(start,end,articles))});
  if(!response.ok)throw Error("Search Console data unavailable");
  return parseSearchConsoleMetrics(await response.json());
}
const fetchAggregate=unstable_cache(async (start:string,end:string,property:string):Promise<SearchConsoleData>=>{
  const config=credentials(); if(!config||property!==config.property)throw Error("Search Console not configured");
  const token=await getToken(config);
  const [site,articles]=await Promise.allSettled([readMetrics(property,token,start,end,false),readMetrics(property,token,start,end,true)]);
  if(site.status!=="fulfilled"||articles.status!=="fulfilled")throw Error("Search Console data unavailable");
  return {state:"ready",start,end,...(site.value?{site:site.value}:{}),...(articles.value?{articles:articles.value}:{})};
},["vi-search-console-final-aggregate-v1"],{revalidate:3600});
/** Server-only, after existing Admin authorization, no query text, identifiers, raw URLs or tokens returned. */
export async function loadSearchConsole(period:string|undefined):Promise<SearchConsoleData> {
  const range=searchConsoleRange(period); if(!range)return {state:"today"};
  const config=credentials(); if(!config)return {state:"unconfigured",...range};
  try{return await fetchAggregate(range.start,range.end,config.property);}catch{return {state:"unavailable",...range};}
}
