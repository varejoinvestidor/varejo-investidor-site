import { unstable_cache } from "next/cache";
import type { SupportedLocale } from "../../../../src/i18n/locales";
import { FAQ_DATA_TTL_SECONDS, PRIVATE_PUBLIC_FAQ_TAG, publicFaqHeaders, publicFaqRequest } from "../../../../src/faq/public-cache-policy";
import { isPrivateTermsFaq } from "../../../../src/private/terms";
import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { PRIVATE_FAQ_PRODUCT } from "../../../../src/private/faq/catalog";
import { privateFaqItems } from "../../../../src/private/faq/resolve";
import type { PrivateFaqItem } from "../../../../src/private/faq/catalog";

const readPublishedFaq = unstable_cache(async (locale: SupportedLocale) => {
  const { items: fallback } = await privateFaqItems(locale);
  const db = createPublisherServiceClient();
  if (!db) throw new Error("Public FAQ source unavailable");
  const questions = await db
    .from("institutional_faq_questions")
    .select("id, slug, category_id, position, priority, sensitive, status")
    .eq("product", PRIVATE_FAQ_PRODUCT)
    .eq("status", "published")
    .order("position");
  if (questions.error) throw new Error("Public FAQ source unavailable");
  if (!questions.data?.length) return null;
  const ids = questions.data.map((row) => row.id);
  const translations = await db
    .from("institutional_faq_question_translations")
    .select("question_id, question, answer, status")
    .in("question_id", ids)
    .eq("language", locale)
    .eq("status", "published");
  if (translations.error) throw new Error("Public FAQ source unavailable");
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
  return items.length ? items : null;
}, ["public-private-faq-v1"], { revalidate: FAQ_DATA_TTL_SECONDS, tags: [PRIVATE_PUBLIC_FAQ_TAG] });

export async function GET(request: Request) {
  const { locale, cacheable } = publicFaqRequest(request.url);
  if (cacheable) {
    try {
      const items = await readPublishedFaq(locale);
      if (items) return NextResponse.json({ source: "database", items }, { headers: publicFaqHeaders(true) });
      const { items: bundled } = await privateFaqItems(locale);
      return NextResponse.json({ source: "code", items: bundled }, { headers: publicFaqHeaders(true) });
    } catch {
      // Serve the bundled public copy briefly without caching it as a database result.
    }
  }
  const { items } = await privateFaqItems(locale);
  return NextResponse.json({ source: "code", items }, { headers: publicFaqHeaders(cacheable, true) });
}
