/** Editorial status is authoritative. Code supplies copy, never publication permission. */
type QuestionRow = {
  id: string; slug: string; category_id: string; position: number;
  priority: boolean; sensitive: boolean; status: string;
};
type TranslationRow = {
  question_id: string; question: string; answer: string;
  status: string; needs_review: boolean;
};
type FaqItem<Category extends string> = {
  n: number; slug: string; category: Category; priority: boolean;
  sensitive: boolean; q: string; a: string;
};

export function publishedFaqItems<Category extends string>(
  questions: QuestionRow[],
  translations: TranslationRow[],
  bundled: FaqItem<Category>[],
  shouldUseBundledTerms: (slug: string) => boolean = () => false,
): FaqItem<Category>[] {
  const byId = new Map(translations.map((row) => [row.question_id, row]));
  const bySlug = new Map(bundled.map((item) => [item.slug, item]));
  const items: FaqItem<Category>[] = [];
  for (const row of questions) {
    if (row.status !== "published") continue;
    const translated = byId.get(row.id);
    // An explicit draft, disabled or pending-review translation is not missing.
    if (translated && (translated.status !== "published" || translated.needs_review)) continue;
    const base = bySlug.get(row.slug);
    const copy = (base && shouldUseBundledTerms(row.slug)) || !translated
      ? base
      : { q: translated.question, a: translated.answer };
    if (!copy?.q.trim() || !copy.a.trim() || [...copy.a].length > 600) continue;
    items.push({
      n: row.position,
      slug: row.slug,
      category: (base?.category ?? row.category_id) as Category,
      priority: row.priority,
      sensitive: row.sensitive,
      q: copy.q,
      a: copy.a,
    });
  }
  return items;
}
