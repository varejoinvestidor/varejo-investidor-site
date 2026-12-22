import { NextResponse } from "next/server";
import {
  CONSENT_ALLOW, CONSENT_COOKIE, CONSENT_DENY, CONSENT_MAX_AGE,
  optedInCookie, sameOriginPost, suppressAnalytics, readSmallAnalyticsJson,
} from "../../../../src/analytics/measurementProtocol";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie, Sec-GPC, DNT" };

export function GET(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new NextResponse(null,{status:403,headers});
  return NextResponse.json({ allowed: optedInCookie(request.headers) }, { headers });
}

export async function POST(request: Request) {
  if (!sameOriginPost(request)) return new NextResponse(null,{status:403,headers});
  let body: unknown;
  try { body = await readSmallAnalyticsJson(request, 256); } catch {
    return new NextResponse(null,{status:400,headers});
  }
  const decision = body && typeof body === "object" ? (body as Record<string, unknown>).choice : null;
  if (decision !== "allow" && decision !== "deny") return new NextResponse(null,{status:400,headers});
  if (decision === "allow" && suppressAnalytics(request.headers)) return new NextResponse(null,{status:403,headers});
  const allowed = decision === "allow";
  const response = NextResponse.json({ allowed }, { headers });
  response.cookies.set(CONSENT_COOKIE, allowed ? CONSENT_ALLOW : CONSENT_DENY, {
    httpOnly:true, secure:process.env.NODE_ENV === "production", sameSite:"strict",
    path:"/api/analytics", maxAge:CONSENT_MAX_AGE,
  });
  return response;
}

