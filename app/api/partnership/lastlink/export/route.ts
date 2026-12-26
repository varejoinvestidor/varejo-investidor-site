import {NextResponse} from "next/server";
import {partnershipDb} from "../../../../../src/partnership/db";
export const dynamic="force-dynamic";
export async function GET(){
 const gate=await partnershipDb(true);
 if(!gate.db)return NextResponse.json({ok:false,error:"Sem acesso."},{status:403,headers:{"cache-control":"no-store"}});
 return NextResponse.json({ok:false,error:"Exportação individual desativada por privacidade. Consulte indicadores agregados no Admin ou o painel oficial Lastlink."},{status:410,headers:{"cache-control":"no-store"}});
}
