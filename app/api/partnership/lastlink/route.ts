import {NextResponse} from "next/server";
// Historical webhook retained as an explicit disabled endpoint: do not parse or store payloads.
export async function POST(){
 return NextResponse.json({ok:false,error:"Webhook de importação individual desativado por privacidade."},{status:503,headers:{"cache-control":"no-store"}});
}
