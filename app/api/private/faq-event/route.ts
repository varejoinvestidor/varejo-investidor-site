import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";

const KINDS = new Set(["view", "open", "search", "search_empty", "category", "cta_primary", "cta_secondary"]);

function safeQuery(value: unknown) {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim().slice(0, 80);
  if (!text || /\d{5,}/.test(text) || /[<>]/.test(text)) return null;
  return text;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const kind = typeof body?.kind === "string" ? body.kind : "";
  if (!KINDS.has(kind)) return NextResponse.json({ ok: false }, { status: 400 });
  const db = createPublisherServiceClient();
  if (!db) return NextResponse.json({ ok: true });
  await db.from("institutional_faq_events").insert({
    product: "private",
    kind,
    question_slug: typeof body.slug === "string" ? body.slug.slice(0, 80) : null,
    category_id: typeof body.category === "string" ? body.category.slice(0, 40) : null,
    language: typeof body.locale === "string" ? body.locale.slice(0, 8) : null,
    query: kind.startsWith("search") ? safeQuery(body.query) : null,
  });
  return NextResponse.json({ ok: true });
}
