import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
/** Intentionally inert: no token inspection, queue mutation, or outbound call until separate homologation.
 * Future adapter uses authenticated, time-limited machine identity and vi_ops_command CAS/idempotency.
 */
export async function POST(){
 return NextResponse.json({code:"INTEGRATION_DISABLED",message:"Integração operacional indisponível."},{status:503,headers:{"Cache-Control":"no-store"}});
}
