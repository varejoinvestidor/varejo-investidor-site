export type CatalogSearchArticle = { slug: string; title: string; excerpt: string; category: string | null };

export function normalizeCatalogQuery(value: string) {
  return value.normalize("NFC").toLowerCase().replace(/\p{Script=Latin}\p{M}*|[^\p{L}\p{M}\p{N}]/gu, (token) =>
    /^\p{Script=Latin}/u.test(token) ? token.normalize("NFD").replace(/\p{M}/gu, "") : " ").trim().replace(/\s+/g, " ");
}

export function searchCatalog(query: string, records: readonly CatalogSearchArticle[], max = 24) {
  const normalized = normalizeCatalogQuery(query);
  const words = normalized.split(" ").filter(Boolean);
  if (normalized.length < 2) return [];
  const matches = new Map<string, { article: CatalogSearchArticle; rank: number }>();
  const known = new Set<string>();
  for (const article of records) {
    if (known.has(article.slug)) continue;
    known.add(article.slug);
    const title = normalizeCatalogQuery(article.title);
    const text = normalizeCatalogQuery([article.title, article.slug, article.excerpt, article.category].join(" "));
    if (!words.every((word) => text.includes(word))) continue;
    const rank = title === normalized ? 3 : title.includes(normalized) ? 2 : words.every(word => title.includes(word)) ? 1 : 0;
    matches.set(article.slug, { article, rank });
  }
  return [...matches.values()].sort((a,b) => b.rank - a.rank).slice(0,max).map(({article}) => article);
}
