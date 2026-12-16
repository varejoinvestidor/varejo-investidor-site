import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { countryCodeFromRequestHeaders, resolveAnalyticsGeo } from "../../../../src/analytics/regions";
import { parseAnalyticsPayload } from "../../../../src/analytics/validateCollect";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";

export const dynamic = "force-dynamic";

const MAX_PER_IP_WINDOW = 120;
const WINDOW_MS = 60_000;
const MAX_BUCKETS = 10_000;
// Match the browser beacon/keepalive budget rather than the hosting platform's larger body limit.
const MAX_BODY_BYTES = 64 * 1024;
const buckets = new Map<string, { count: number; reset: number }>();
let nextSweep = 0;
class BodyTooLarge extends Error {}

function rateLimit(ip: string): number {
  const now = Date.now();
  if (now >= nextSweep) {
    for (const [key, row] of buckets) {
      if (now >= row.reset) buckets.delete(key);
    }
    nextSweep = now + WINDOW_MS;
  }

  const row = buckets.get(ip);
  if (!row || now >= row.reset) {
    // Do not evict active buckets: that would reset their quotas.
    if (!row && buckets.size >= MAX_BUCKETS) return WINDOW_MS / 1000;
    buckets.set(ip, { count: 1, reset: now + WINDOW_MS });
    return 0;
  }
  if (row.count >= MAX_PER_IP_WINDOW) return Math.ceil((row.reset - now) / 1000);
  row.count += 1;
  return 0;
}

async function readAnalyticsJson(request: Request): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && Number(length) > MAX_BODY_BYTES) throw new BodyTooLarge();
  if (!request.body) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw new BodyTooLarge();
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

function hasAnalyticsFieldTypes(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const body = value as Record<string, unknown>;
  if (typeof body.path !== "string") return false;
  for (const key of ["pageTitle", "elementKey", "elementLabel", "locale", "referrer", "sessionId", "timezone"]) {
    if (body[key] != null && typeof body[key] !== "string") return false;
  }
  return true;
}

export async function POST(request: Request) {
  // Forwarded IP provenance still depends on the hosting proxy.
  const ip = request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim() ?? "";
  const retryAfter = rateLimit(ip.length <= 45 && isIP(ip) ? ip : "unknown");
  if (retryAfter) {
    return new NextResponse(null, { status: 429, headers: { "Retry-After": String(retryAfter) } });
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (ua.length < 8) {
    return new NextResponse(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await readAnalyticsJson(request);
  } catch (error) {
    if (error instanceof BodyTooLarge) {
      return NextResponse.json({ error: "Body too large" }, { status: 413 });
    }
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!hasAnalyticsFieldTypes(body)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const payload = parseAnalyticsPayload(body);
  if (!payload) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const admin = createPublisherServiceClient();
  if (!admin) {
    return new NextResponse(null, { status: 204 });
  }

  const geo = resolveAnalyticsGeo({
    countryHeader: countryCodeFromRequestHeaders(request.headers),
    locale: payload.locale,
    timezone: payload.timezone,
  });

  const legacyArgs = {
    p_kind: payload.kind,
    p_path: payload.path,
    p_page_title: payload.pageTitle,
    p_element_key: payload.elementKey,
    p_element_label: payload.elementLabel,
    p_locale: payload.locale,
    p_referrer: payload.referrer,
    p_session_id: payload.sessionId,
  };

  let error = (
    await admin.rpc("record_site_analytics_event", {
      ...legacyArgs,
      p_timezone: payload.timezone,
      p_country_code: geo.countryCode,
      p_region_id: geo.regionId,
      p_region_label: geo.regionLabel,
    })
  ).error;

  if (error && /Could not find the function|PGRST202|schema cache/i.test(error.message)) {
    ({ error } = await admin.rpc("record_site_analytics_event", legacyArgs));
  }

  if (error) {
    if (/record_site_analytics_event|site_analytics_events|PGRST202|PGRST205/i.test(error.message)) {
      return new NextResponse(null, { status: 204 });
    }
    return NextResponse.json({ error: "Storage failed" }, { status: 500 });
  }

  return new NextResponse(null, { status: 204 });
}
