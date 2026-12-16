import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";

export const dynamic = "force-dynamic";

const buckets = new Map<string, { count: number; reset: number }>();
const KINDS = new Set(["play_click", "banner_impression", "banner_click", "video_impression"]);

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const row = buckets.get(ip);
  if (!row || now > row.reset) buckets.set(ip, { count: 1, reset: now + 60_000 });
  else if (row.count >= 40) return new NextResponse(null, { status: 429 });
  else row.count += 1;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const kind = String(body.kind ?? "");
  if (!KINDS.has(kind)) return new NextResponse(null, { status: 400 });
  const db = createPublisherServiceClient();
  if (!db) return new NextResponse(null, { status: 204 });
  const ua = request.headers.get("user-agent") ?? "";
  const device = /mobile|android|iphone/i.test(ua) ? "mobile" : "desktop";
  await db.from("article_media_events").insert({
    language: String(body.language ?? "").slice(0, 12),
    kind,
    target_id: String(body.targetId ?? "").slice(0, 80),
    path: String(body.path ?? "").slice(0, 300),
    device,
  });
  return new NextResponse(null, { status: 204 });
}
