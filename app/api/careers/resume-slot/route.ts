import { NextResponse } from "next/server";
import { createResumeSlot, rateLimit } from "../../../../src/careers/applyService";
import { resumeIntent, resumeMime } from "../../../../src/careers/resumeBinding";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(ip, 10)) return NextResponse.json({ error: "rate" }, { status: 429 });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "file" }, { status: 400 });
  }
  const filename = body?.filename;
  const intent = resumeIntent(body?.purpose, body?.email, body?.jobSlug);
  if (typeof filename !== "string" || filename.length > 255 || !resumeMime(filename) || !intent) {
    return NextResponse.json({ error: "file" }, { status: 400 });
  }
  const slot = await createResumeSlot(filename, intent);
  if ("error" in slot) return NextResponse.json({ error: slot.error }, { status: slot.error === "closed" ? 403 : 503 });
  return NextResponse.json(slot, { headers: { "Cache-Control": "no-store" } });
}
