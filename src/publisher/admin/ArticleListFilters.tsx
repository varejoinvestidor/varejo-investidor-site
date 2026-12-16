import Link from "next/link";
import { LANGUAGE_CATALOG } from "../../i18n/languageCatalog";
import type { parseAdminArticleFilters } from "../articles/admin-list-filters";

type Props = {
  categories: { id: string; name_pt: string }[];
  filters: ReturnType<typeof parseAdminArticleFilters>;
};

const fieldClass = "admin-control mt-1 block min-h-10 w-full min-w-0 rounded border border-line/20 px-3 py-2 text-sm normal-case tracking-normal";

export function ArticleListFilters({ categories, filters }: Props) {
  return (
    <form action="/admin/artigos" method="get" className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-line/15 p-4 text-xs uppercase tracking-wide text-paper/65 sm:grid-cols-2 lg:grid-cols-4">
      <label>Status
        <select name="status" defaultValue={filters.status ?? ""} className={fieldClass}>
          <option value="">Todos</option><option value="draft">Rascunho</option><option value="review">Revisão</option>
          <option value="scheduled">Agendado</option><option value="published">Publicado</option><option value="archived">Arquivado</option>
        </select>
      </label>
      <label>Idioma
        <select name="language" defaultValue={filters.language ?? ""} className={fieldClass}>
          <option value="">Todos os idiomas</option>
          {LANGUAGE_CATALOG.map(({ locale, nativeName, code }) => <option key={locale} value={locale}>{nativeName} ({code})</option>)}
        </select>
      </label>
      <label>Categoria
        <select name="category" defaultValue={filters.category_id ?? ""} className={fieldClass}>
          <option value="">Todas</option>
          {categories.map(({ id, name_pt }) => <option key={id} value={id}>{name_pt}</option>)}
        </select>
      </label>
      <label>Vídeo de capa
        <select name="video" defaultValue={filters.video ?? ""} className={fieldClass}>
          <option value="">Todos os formatos</option><option value="none">Sem vídeo de capa</option>
          <option value="horizontal">Horizontal (16:9)</option><option value="vertical">Vertical (9:16)</option>
        </select>
      </label>
      <label>Ordenar
        <select name="sort" defaultValue={filters.sort} className={fieldClass}>
          <option value="updated">Última edição</option><option value="published">Publicados mais recentes</option>
          <option value="views">Mais visualizados</option><option value="views-asc">Menos visualizados</option>
        </select>
      </label>
      <label>Mínimo de visualizações
        <input type="number" name="minViews" min="0" max="2147483647" step="1" inputMode="numeric" defaultValue={filters.minViews} placeholder="Sem mínimo" className={fieldClass} />
      </label>
      <label className="sm:col-span-2">Busca
        <input name="q" defaultValue={filters.q} maxLength={80} placeholder="Título ou slug" className={fieldClass} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
        <button type="submit" className="min-h-10 rounded bg-gold px-4 font-bold text-ink">Aplicar filtros</button>
        <Link href="/admin/artigos" className="inline-flex min-h-10 items-center px-2 hover:text-gold">Limpar filtros</Link>
        <Link href="/admin/artigos/novo" className="inline-flex min-h-10 items-center rounded border border-gold/35 px-4 font-bold text-gold hover:bg-gold/10 sm:ml-auto">Novo artigo</Link>
      </div>
    </form>
  );
}
