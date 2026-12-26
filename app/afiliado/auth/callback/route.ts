import { NextRequest, NextResponse } from "next/server";
import { createPublisherServerClient } from "../../../../src/publisher/supabase/server";
import { SITE_URL } from "../../../../src/config/site";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const client = createPublisherServerClient();
  if (!code || !client) return NextResponse.redirect(SITE_URL + "/afiliado/login");
  const {error}=await client.auth.exchangeCodeForSession(code);
  if(error)return NextResponse.redirect(SITE_URL + "/afiliado/login");
  await client.rpc("affiliate_portal_claim");
  const response=NextResponse.redirect(SITE_URL + "/afiliado");
  response.headers.set("Cache-Control","private, no-store");response.headers.set("Referrer-Policy","no-referrer");
  return response;
}
