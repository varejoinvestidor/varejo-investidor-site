import { NextResponse } from "next/server";
import { loadPublicEliteHub } from "../../../../../src/elite/loadPublicEliteHub";
import { pageClosedOperations,parseClosedFilters } from "../../../../../src/elite/eliteReportPageData";

export const dynamic="force-dynamic";
export async function GET(request:Request){
 const parsed=parseClosedFilters(new URL(request.url).searchParams);
 if(!parsed)return NextResponse.json({error:"invalid_filters"},{status:400,headers:{"Cache-Control":"no-store"}});
 try{
 const data=await loadPublicEliteHub();
 if(data.source.state==="unavailable")return NextResponse.json({error:"unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
 return NextResponse.json(pageClosedOperations(data,parsed.filters,parsed.page),{headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
 }catch{return NextResponse.json({error:"unavailable"},{status:503,headers:{"Cache-Control":"no-store"}})}
}
