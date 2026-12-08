import { isPrivateTermsFaq } from "../../../../src/private/terms";
import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { PRIVATE_FAQ_PRODUCT } from "../../../../src/private/faq/catalog";
import { privateFaqItems } from "../../../../src/private/faq/resolve";
import type { PrivateFaqItem } from "../../../../src/private/faq/catalog";

export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale") || "pt";
  const { items: fallback } = await privateFaqItems(locale);
  const db = createPublisherServiceClient();
  if (!db) return NextResponse.json({ source: "code", items: fallback });
  const questions = await db
    .from("institutional_faq_questions")
    .select("id, slug, category_id, position, priority, sensitive, status")
    .eq("product", PRIVATE_FAQ_PRODUCT)
    .eq("status", "published")
    .order("position");
  if (questions.error || !questions.data?.length) return NextResponse.json({ source: "code", items: fallback });
  const ids = questions.data.map((row) => row.id);
  const translations = await db
    .from("institutional_faq_question_translations")
    .select("question_id, question, answer, status")
    .in("question_id", ids)
    .eq("language", locale)
    .eq("status", "published");
  if (translations.error) return NextResponse.json({ source: "code", items: fallback });
  const byId = new Map((translations.data ?? []).map((row) => [row.question_id, row]));
  const bySlug = new Map(fallback.map((item) => [item.slug, item]));
  const items: PrivateFaqItem[] = [];
  for (const row of questions.data) {
    const translated = byId.get(row.id);
    const base = bySlug.get(row.slug);
    const currentTerms = isPrivateTermsFaq(row.slug) ? base : undefined;
    const answer = currentTerms?.a || translated?.answer || base?.a;
    const question = currentTerms?.q || translated?.question || base?.q;
    if (!question || !answer || answer.length > 600) continue;
    items.push({
      n: row.position,
      slug: row.slug,
      category: (base?.category ?? row.category_id) as PrivateFaqItem["category"],
      priority: row.priority,
      sensitive: row.sensitive,
      q: question,
      a: answer,
    });
  }
  if (!items.length) return NextResponse.json({ source: "code", items: fallback });
  return NextResponse.json({ source: "database", items });
}
