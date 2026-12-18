/** The source editorial lineup, independent from the database's configurable featured flag. */
export const fixedLocalArticleSlugs = [
  "dolar-juros-e-mercado-global",
  "forex-ouro-e-petroleo",
  "ciclos-economicos-varejo",
  "bitcoin-liquidez-e-risco",
  "etfs-acoes-globais-patrimonio",
] as const;

type CatalogCard = { slug: string; language: string; featured?: boolean };

export function prioritizeFixedLocalArticles<T extends CatalogCard>(
  locale: string,
  archive: readonly T[],
  published: readonly T[],
): T[] {
  const source = new Map(archive.filter((article) => article.language === locale).map((article) => [article.slug, article]));
  const fixed = fixedLocalArticleSlugs.flatMap((slug) => {
    const article = source.get(slug);
    return article ? [article] : [];
  });
  const chosen = new Set(fixed.map(({ slug }) => slug));
  const rest = published.filter(({ language, slug }) => {
    if (language !== locale || chosen.has(slug)) return false;
    chosen.add(slug);
    return true;
  });
  // The first archive card is the featured card. Remaining archive cards still precede all DB rows.
  return fixed.length ? [...fixed, ...rest].map((article, index) => ({ ...article, featured: index === 0 })) : rest;
}
