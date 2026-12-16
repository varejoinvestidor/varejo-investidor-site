import { NextResponse } from "next/server";
import { createResumeSlot, rateLimit } from "../../../../src/careers/applyService";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(ip, 10)) return NextResponse.json({ error: "rate" }, { status: 429 });
  let body: { filename?: string };
  try {
    body = (await request.json()) as { filename?: string };
  } catch {
    return NextResponse.json({ error: "file" }, { status: 400 });
  }
  const filename = String(body.filename ?? "");
  if (!/\.(pdf|doc|docx)$/i.test(filename)) return NextResponse.json({ error: "file" }, { status: 400 });
  const slot = await createResumeSlot(filename);
  if ("error" in slot) return NextResponse.json({ error: slot.error }, { status: 503 });
  return NextResponse.json(slot);
}
