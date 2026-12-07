import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { DEFAULT_PORTAL_BLOCKS } from "../../../../../src/publisher/portal/copy";
import { savePortalSettings } from "../../../../../src/publisher/portal/actions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { getPublisherHubPath } from "../../../../../src/publisher/public/paths";

const LABELS: Record<string, string> = {
  header: "Cabeçalho",
  videos: "Vídeos",
  banner: "Banner Nível Lobo",
  categories: "Categorias",
  featured: "Artigo em destaque",
  search: "Pesquisa",
  list: "Listagem de artigos",
};

export default async function AdminArticleSettingsPage(props: { searchParams?: Promise<{ language?: string; preview?: string }> }) {
  const searchParams = await props.searchParams;
  await requirePublisherManagerPage();
  const language = searchParams?.language || "pt";
  const db = createPublisherServiceClient();
  const saved = db ? (await db.from("article_page_settings").select("blocks, status").eq("language", language).maybeSingle()).data : null;
  const blocks = Array.isArray(saved?.blocks) && saved.blocks.length ? saved.blocks : DEFAULT_PORTAL_BLOCKS.map((key, order) => ({ key, enabled: true, order }));
  const preview = searchParams?.preview === "mobile" ? "mobile" : "desktop";
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <ArticlesPortalNav />
      <h2 className="font-serif text-3xl text-paper">Configurações da página</h2>
      <p className="text-sm">
        <a className="underline" href={`${getPublisherHubPath(language)}`} target="_blank" rel="noreferrer">Prévia {language}</a>
        {" · "}
        <a className="underline" href={`?language=${language}&preview=desktop`}>Desktop</a>
        {" · "}
        <a className="underline" href={`?language=${language}&preview=mobile`}>Mobile</a>
      </p>
      <iframe title="Prévia" src={getPublisherHubPath(language)} className="border border-white/15" style={{ width: preview === "mobile" ? 390 : "100%", height: 640 }} />
      <form className="flex flex-wrap gap-2 text-xs">
        {SUPPORTED_LOCALES.map((locale) => <button key={locale} name="language" value={locale} className="border border-white/15 px-2 py-1">{locale}</button>)}
      </form>
      <form action={savePortalSettings} className="space-y-3">
        <input type="hidden" name="language" value={language} />
        {blocks.map((block: { key: string; enabled?: boolean; order?: number }, index: number) => (
          <div key={block.key} className="flex items-center gap-3 text-sm">
            <input type="checkbox" name={`enabled_${block.key}`} defaultChecked={block.enabled !== false} />
            <span className="w-48">{LABELS[block.key] ?? block.key}</span>
            <input name={`order_${block.key}`} type="number" defaultValue={block.order ?? index} className="w-20 border border-white/15 bg-transparent px-2 py-1" />
          </div>
        ))}
        <div className="flex gap-2">
          <button name="status" value="draft" className="border border-white/20 px-4 py-2 text-sm">Salvar rascunho</button>
          <button name="status" value="published" className="bg-white px-4 py-2 text-sm font-bold text-black">Publicar</button>
        </div>
      </form>
    </div>
  );
}
