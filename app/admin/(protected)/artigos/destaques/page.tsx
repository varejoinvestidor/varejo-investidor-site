import Link from "next/link";
import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerRenderPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function AdminFeaturedArticlesPage() {
  await requirePublisherManagerRenderPage();
  const db = createPublisherServiceClient();
  const rows = db
    ? (await db.from("articles").select("id, title, language, slug, status").eq("featured", true).order("updated_at", { ascending: false }).limit(100)).data ?? []
    : [];
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <ArticlesPortalNav />
      <h2 className="font-serif text-3xl text-paper">Histórico editorial</h2>
      <p className="text-sm text-paper/60">Marcas editoriais antigas preservadas para histórico. Os artigos aparecem normalmente no catálogo, sem seção separada nem prioridade por esta marca.</p>
      <ul className="space-y-2 text-sm">
        {rows.map((article) => (
          <li key={article.id}>
            <Link className="underline" href={`/admin/artigos/${article.id}`}>{article.language} · {article.status} · {article.title}</Link>
          </li>
        ))}
        {!rows.length ? <li>Nenhum artigo marcado como destaque.</li> : null}
      </ul>
    </div>
  );
}
