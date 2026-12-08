import { unstable_cache } from "next/cache";
import type { SupportedLocale } from "../../../../src/i18n/locales";
import { FAQ_DATA_TTL_SECONDS, SELECT_PUBLIC_FAQ_TAG, publicFaqHeaders, publicFaqRequest } from "../../../../src/faq/public-cache-policy";
import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { SELECT_FAQ_PRODUCT, type SelectFaqItem } from "../../../../src/select/faq/catalog";
import { selectFaqItems } from "../../../../src/select/faq/resolve";

const readPublishedFaq = unstable_cache(async (locale: SupportedLocale) => {
  const { items: fallback } = await selectFaqItems(locale);
  const db = createPublisherServiceClient();
  if (!db) throw new Error("Public FAQ source unavailable");
  const questions = await db.from("institutional_faq_questions").select("id, slug, category_id, position, priority, sensitive, status").eq("product", SELECT_FAQ_PRODUCT).eq("status", "published").order("position");
  if (questions.error) throw new Error("Public FAQ source unavailable");
  if (!questions.data?.length) return null;
  const ids = questions.data.map((row) => row.id);
  const translations = await db.from("institutional_faq_question_translations").select("question_id, question, answer, status").in("question_id", ids).eq("language", locale).eq("status", "published");
  if (translations.error) throw new Error("Public FAQ source unavailable");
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
  return items.length ? items : null;
}, ["public-select-faq-v1"], { revalidate: FAQ_DATA_TTL_SECONDS, tags: [SELECT_PUBLIC_FAQ_TAG] });

export async function GET(request: Request) {
  const { locale, cacheable } = publicFaqRequest(request.url);
  if (cacheable) {
    try {
      const items = await readPublishedFaq(locale);
      if (items) return NextResponse.json({ source: "database", items }, { headers: publicFaqHeaders(true) });
      const { items: bundled } = await selectFaqItems(locale);
      return NextResponse.json({ source: "code", items: bundled }, { headers: publicFaqHeaders(true) });
    } catch {
      // Serve the bundled public copy briefly without caching it as a database result.
    }
  }
  const { items } = await selectFaqItems(locale);
  return NextResponse.json({ source: "code", items }, { headers: publicFaqHeaders(cacheable, true) });
}
