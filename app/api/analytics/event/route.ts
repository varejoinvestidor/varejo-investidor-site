import { createHmac, randomBytes } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import {
  CONSENT_VERSION, optedInCookie, sameOriginPost, readSmallAnalyticsJson, AnalyticsBodyTooLarge, validateMeasurementBody,
} from "../../../../src/analytics/measurementProtocol";
import { normalizeVisitUtm, resolveVisitCountry } from "../../../../src/analytics/visitPreparation";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store" };

// Process-only, random secret; never persist/log digests or raw IP. No per-user cookie ID.
const limiterSecret = randomBytes(32);
const limiter = new Map<string, number>();
let windowStart = 0;
let total = 0;
function withinBudget(headers: Headers) {
  const now = Date.now();
  if (now - windowStart >= 60_000 || now < windowStart) {
    limiter.clear(); windowStart = now; total = 0;
  }
  if (++total > 12_000) return false;
  // Use the CDN-owned forwarding header only on that deployment; other hosts get a shared bucket.
  const network = process.env.VERCEL === "1" ? headers.get("x-vercel-forwarded-for")?.split(",",1)[0]?.trim() : null;
  const key = network && network.length <= 45 && isIP(network)
    ? createHmac("sha256",limiterSecret).update(network).digest("base64url") : "unknown";
  const prev = limiter.get(key) ?? 0;
  if ((!prev && limiter.size >= 10_000) || prev >= (key === "unknown" ? 600 : 120)) return false;
  limiter.set(key,prev+1);
  return true;
}

export async function POST(request: Request) {
  if (!sameOriginPost(request) || !optedInCookie(request.headers) ||
      request.headers.get("x-vi-measurement") !== CONSENT_VERSION) return new NextResponse(null,{status:204,headers:noStore});
  if (!withinBudget(request.headers)) return new NextResponse(null,{status:429,headers:{...noStore,"Retry-After":"60"}});
  let raw: unknown;
  try { raw = await readSmallAnalyticsJson(request, 4096); }
  catch(err) { return new NextResponse(null,{status:err instanceof AnalyticsBodyTooLarge ? 413 : 400,headers:noStore}); }
  const payload = validateMeasurementBody(raw);
  if (!payload) return new NextResponse(null,{status:400,headers:noStore});

  const admin = createPublisherServiceClient();
  if (!admin) {
    console.warn("[site-analytics] service unavailable");
    return new NextResponse(null,{status:503,headers:noStore});
  }
  const base = { p_visit_id:payload.id, p_path_group:payload.group };
  let failed: boolean;
  if (payload.kind === "click") {
    const response = await admin.rpc("record_site_analytics_action_v2",{ ...base, p_action:payload.action });
    failed = Boolean(response.error);
  } else {
    const region = resolveVisitCountry({
      trustedCdnCountry:process.env.VERCEL === "1" ? request.headers.get("x-vercel-ip-country") : null,
      timezone:payload.timezone,
    });
    const utm = normalizeVisitUtm({source:payload.source,medium:payload.medium,campaign:payload.campaign});
    const response = await admin.rpc("record_site_analytics_visit_v2",{
      ...base, p_country_code:region.countryCode, p_country_source:region.countrySource,
      p_utm_source:utm.source, p_utm_medium:utm.medium, p_utm_campaign:utm.campaign, p_locale:payload.locale,
    });
    failed = Boolean(response.error);
  }
  // Log the operational category only; never log IDs, consent values, IPs or URLs.
  if (failed) console.warn("[site-analytics] RPC unavailable");
  // No legacy fallback: it would reintroduce raw fields and a second tracking regime.
  return new NextResponse(null,{status:failed ? 503 : 204,headers:noStore});
}
