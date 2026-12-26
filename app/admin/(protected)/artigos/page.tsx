import Link from "next/link";
import { ArticleListFilters } from "../../../../src/publisher/admin/ArticleListFilters";
import { ArticleListTable } from "../../../../src/publisher/admin/ArticleListTable";
import { listArticles } from "../../../../src/publisher/articles/actions";
import { ARTICLE_PAGE_SIZE, parseAdminArticleFilters } from "../../../../src/publisher/articles/admin-list-filters";
import { getPublisherPageSession } from "../../../../src/publisher/supabase/server";
import { listCategories } from "../../../../src/publisher/taxonomy/actions";
import { ArticlesPortalNav } from "../../../../src/publisher/admin/ArticlesPortalNav";

type Props = { searchParams?: Record<string, string | string[] | undefined> };

export default async function AdminArtigosPage({ searchParams }: Props) {
  const filters = parseAdminArticleFilters(searchParams);
  const [{ profile }, categoriesResult, result] = await Promise.all([
    getPublisherPageSession(),
    listCategories(),
    listArticles(filters),
  ]);

  if (!result.ok) {
    return <p className="text-sm text-fall">{result.error}</p>;
  }

  const found = result.data ?? [];
  const items = found.slice(0, ARTICLE_PAGE_SIZE);
  const hasNext = found.length > ARTICLE_PAGE_SIZE && filters.page < 10000;
  const pageHref = (page: number) => {
    const params = new URLSearchParams();
    for (const key of ["status", "q", "language", "category", "sort", "video", "minViews"] as const) {
      const value = searchParams?.[key];
      if (typeof value === "string" && value) params.set(key, value);
    }
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return `/admin/artigos${query ? `?${query}` : ""}`;
  };
  const categories =
    categoriesResult.ok && categoriesResult.data
      ? categoriesResult.data.map((c) => ({ id: c.id, name_pt: c.name_pt }))
      : [];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <ArticlesPortalNav />
      <div>
        <h2 className="font-serif text-3xl tracking-tight text-paper">Artigos</h2>
        <p className="mt-2 text-sm text-paper/55">
          {items.length} nesta página. Use os filtros para explorar o catálogo completo.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-paper/70">
          Visualizações registradas são contagens acumuladas de artigos. Na coleta atual, somente acessos com
          consentimento são contabilizados. Zero não comprova ausência de leitores; os registros anteriores
          permanecem no histórico e não são diretamente comparáveis à nova coleta.
          {" "}<Link className="font-semibold text-gold hover:underline" href="/admin/vi-administrador">Ver medição do site</Link>.
        </p>
      </div>

      <ArticleListFilters categories={categories} filters={filters} />


      <div className="overflow-x-auto rounded-xl border border-line/12">
        <ArticleListTable items={items} isAdmin={profile?.role === "admin"} />
      </div>
      {(filters.page > 1 || hasNext) && (
        <nav aria-label="Paginação de artigos" className="flex flex-wrap items-center justify-between gap-3 text-sm text-paper/70">
          {filters.page > 1 ? <Link href={pageHref(filters.page - 1)} className="rounded border border-line/20 px-4 py-2 hover:text-gold">Página anterior</Link> : <span />}
          <span>Página {filters.page}</span>
          {hasNext ? <Link href={pageHref(filters.page + 1)} className="rounded border border-line/20 px-4 py-2 hover:text-gold">Próxima página</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
