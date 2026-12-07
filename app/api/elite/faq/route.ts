import { NextResponse } from "next/server";
import { ELITE_FAQ_PRODUCT, isEliteFaqCategory, type EliteFaqItem } from "../../../../src/elite/faq/catalog";
import { eliteFaqPt } from "../../../../src/elite/faq/seed";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";

export const dynamic = "force-dynamic";

function response(items: readonly EliteFaqItem[], visible: boolean) {
  return NextResponse.json({ items, visible }, { headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  // Unapproved copy is available for review only in development and Vercel Preview.
  const draftPreview = process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";
  if (draftPreview) return response(eliteFaqPt, true);

  const db = createPublisherServiceClient();
  if (!db) return response([], false);
  const settings = await db.from("institutional_faq_settings").select("section_visible").eq("product", ELITE_FAQ_PRODUCT).maybeSingle();
  if (settings.error || !settings.data?.section_visible) return response([], false);
  const now = new Date().toISOString();
  const questions = await db.from("institutional_faq_questions")
    .select("id, slug, category_id, position, priority, keywords")
    .eq("product", ELITE_FAQ_PRODUCT).eq("status", "published").eq("editorial_status", "approved").eq("legal_status", "approved")
    .or(`publish_at.is.null,publish_at.lte.${now}`).order("position");
  if (questions.error || !questions.data?.length) return response([], false);
  const categories = await db.from("institutional_faq_categories").select("id").eq("product", ELITE_FAQ_PRODUCT).eq("active", true);
  if (categories.error) return response([], false);
  const active = new Set(categories.data.map(row => row.id));
  const translations = await db.from("institutional_faq_question_translations")
    .select("question_id, question, answer").in("question_id", questions.data.map(row => row.id))
    .eq("language", "pt").eq("status", "published").eq("needs_review", false);
  if (translations.error) return response([], false);
  const byId = new Map(translations.data.map(row => [row.question_id, row]));
  const items: EliteFaqItem[] = [];
  for (const row of questions.data) {
    const translation = byId.get(row.id);
    const category = row.category_id.replace(/^elite-/, "");
    if (!active.has(row.category_id) || !translation || !isEliteFaqCategory(category)) continue;
    if (!translation.question || !translation.answer || Array.from(translation.answer).length > 600) continue;
    items.push({ n: row.position, slug: row.slug, category, priority: row.priority,
      q: translation.question, a: translation.answer, keywords: row.keywords });
  }
  return response(items, items.length > 0);
}
