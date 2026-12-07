import { NextResponse } from "next/server";
import { ELITE_FAQ_PRODUCT, isEliteFaqCategory } from "../../../../src/elite/faq/catalog";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";

const KINDS = new Set(["view", "category", "question", "search", "search_empty", "lobo_click", "elite_click", "reports_click"]);

export async function POST(request: Request) {
  // Preview checks must not pollute production usage metrics.
  if (process.env.VERCEL_ENV !== "production") return new Response(null, { status: 204 });
  if (Number(request.headers.get("content-length") || "0") > 1000) return new Response(null, { status: 413 });
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const text = await request.text();
  if (text.length > 1000) return new Response(null, { status: 413 });
  let input: unknown;
  try { input = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  if (!input || typeof input !== "object") return new Response(null, { status: 400 });
  const { kind, item } = input as Record<string, unknown>;
  if (typeof kind !== "string" || !KINDS.has(kind)) return new Response(null, { status: 400 });
  const db = createPublisherServiceClient();
  if (!db) return new Response(null, { status: 204 });
  if (kind === "question") {
    if (typeof item !== "string" || !/^[a-z0-9-]{1,120}$/.test(item)) return new Response(null, { status: 400 });
    const question = await db.from("institutional_faq_questions").select("id").eq("product", ELITE_FAQ_PRODUCT)
      .eq("status", "published").eq("slug", item).maybeSingle();
    if (!question.data) return new Response(null, { status: 400 });
  }
  if (kind === "category" && (typeof item !== "string" || !isEliteFaqCategory(item))) return new Response(null, { status: 400 });
  const saved = await db.from("institutional_faq_events").insert({
    product: ELITE_FAQ_PRODUCT, kind, language: "pt",
    question_slug: kind === "question" ? item : null,
    category_id: kind === "category" ? `elite-${item}` : null,
  });
  if (saved.error) return NextResponse.json({ error: "Evento indisponível." }, {status: 503});
  return new Response(null, { status: 204 });
}
