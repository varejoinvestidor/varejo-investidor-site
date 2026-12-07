import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { SELECT_FAQ_PRODUCT, type SelectFaqItem } from "../../../../src/select/faq/catalog";
import { selectFaqItems } from "../../../../src/select/faq/resolve";

export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale") || "pt";
  const { items: fallback } = await selectFaqItems(locale);
  const db = createPublisherServiceClient();
  if (!db) return NextResponse.json({ source: "code", items: fallback });
  const questions = await db.from("institutional_faq_questions").select("id, slug, category_id, position, priority, sensitive, status").eq("product", SELECT_FAQ_PRODUCT).eq("status", "published").order("position");
  if (questions.error || !questions.data?.length) return NextResponse.json({ source: "code", items: fallback });
  const ids = questions.data.map((row) => row.id);
  const translations = await db.from("institutional_faq_question_translations").select("question_id, question, answer, status").in("question_id", ids).eq("language", locale).eq("status", "published");
  if (translations.error) return NextResponse.json({ source: "code", items: fallback });
  const byId = new Map((translations.data ?? []).map((row) => [row.question_id, row]));
  const bySlug = new Map(fallback.map((item) => [item.slug, item]));
  const items: SelectFaqItem[] = [];
  for (const row of questions.data) {
    const translated = byId.get(row.id);
    const base = bySlug.get(row.slug);
    const answer = translated?.answer || base?.a;
    const question = translated?.question || base?.q;
    if (!question || !answer || answer.length > 600) continue;
    items.push({
      n: row.position,
      slug: row.slug,
      category: (base?.category ?? row.category_id) as SelectFaqItem["category"],
      priority: row.priority,
      sensitive: row.sensitive,
      q: question,
      a: answer,
    });
  }
  if (!items.length) return NextResponse.json({ source: "code", items: fallback });
  return NextResponse.json({ source: "database", items });
}
