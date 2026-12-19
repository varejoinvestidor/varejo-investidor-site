import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import type { SupportedLocale } from "../../../../src/i18n/locales";
import { FAQ_DATA_TTL_SECONDS, PRIVATE_PUBLIC_FAQ_TAG, publicFaqHeaders, publicFaqRequest } from "../../../../src/faq/public-cache-policy";
import { publishedFaqItems } from "../../../../src/faq/publication-policy";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { PRIVATE_FAQ_PRODUCT, type PrivateFaqItem } from "../../../../src/private/faq/catalog";
import { privateFaqItems } from "../../../../src/private/faq/resolve";
import { isPrivateTermsFaq } from "../../../../src/private/terms";

const readPublishedFaq = unstable_cache(async (locale: SupportedLocale): Promise<PrivateFaqItem[]> => {
  const db = createPublisherServiceClient();
  if (!db) throw new Error("Public FAQ source unavailable");
  const questions = await db.from("institutional_faq_questions")
    .select("id, slug, category_id, position, priority, sensitive, status")
    .eq("product", PRIVATE_FAQ_PRODUCT).eq("status", "published").order("position");
  if (questions.error || !questions.data) throw new Error("Public FAQ source unavailable");
  if (!questions.data.length) return [];

  // Read every translation status so unpublished rows cannot masquerade as missing.
  const translations = await db.from("institutional_faq_question_translations")
    .select("question_id, question, answer, status, needs_review")
    .in("question_id", questions.data.map((row) => row.id)).eq("language", locale);
  if (translations.error || !translations.data) throw new Error("Public FAQ source unavailable");

  const bundled = await privateFaqItems(locale);
  return publishedFaqItems(questions.data, translations.data,
    bundled.answerLocale === locale ? bundled.items : [], isPrivateTermsFaq);
}, ["public-private-faq-v2"], { revalidate: FAQ_DATA_TTL_SECONDS, tags: [PRIVATE_PUBLIC_FAQ_TAG] });

export async function GET(request: Request) {
  // Even noncanonical query strings must use the authoritative, locale-bounded data source.
  const { locale } = publicFaqRequest(request.url);
  try {
    const items = await readPublishedFaq(locale);
    return NextResponse.json({ source: "database", items }, { headers: publicFaqHeaders() });
  } catch {
    // Without publication state, serving the catalog could revive revoked content.
    return NextResponse.json({ source: "unavailable", items: [] }, { status: 503, headers: publicFaqHeaders() });
  }
}
