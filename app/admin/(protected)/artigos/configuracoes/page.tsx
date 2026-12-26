import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerRenderPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { DEFAULT_PORTAL_BLOCKS } from "../../../../../src/publisher/portal/copy";
import { MAX_PIN_POSITION, readFeedPositions } from "../../../../../src/publisher/portal/feed";
import { savePortalSettings } from "../../../../../src/publisher/portal/actions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { getPublisherHubPath } from "../../../../../src/publisher/public/paths";

const LABELS: Record<string, string> = {
  header: "Cabeçalho",
  videos: "Vídeos no fluxo",
  banner: "Banner Nível Lobo",
  categories: "Categorias",
  search: "Pesquisa",
  list: "Listagem de artigos",
};

export default async function AdminArticleSettingsPage({ searchParams }: { searchParams?: { language?: string; preview?: string } }) {
  await requirePublisherManagerRenderPage();
  const language = searchParams?.language || "pt";
  const db = createPublisherServiceClient();
  const saved = db ? (await db.from("article_page_settings").select("blocks, status").eq("language", language).maybeSingle()).data : null;
  const rawBlocks = Array.isArray(saved?.blocks) ? saved.blocks : [];
  const positions = readFeedPositions(rawBlocks);
  const blocks = DEFAULT_PORTAL_BLOCKS.map((key, order) => {
    const stored = rawBlocks.find((block: {key?: string}) => block?.key === key);
    return { key, enabled: key === "list" || stored?.enabled !== false, order: Number.isFinite(stored?.order) ? stored.order : order };
  }).sort((a, b) => a.order - b.order);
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
      <iframe title="Prévia" src={getPublisherHubPath(language)} className="border border-white/15" style={{ width: preview === "mobile" ? "min(390px, 100%)" : "100%", height: 640 }} />
      <form className="flex flex-wrap gap-2 text-xs">
        {SUPPORTED_LOCALES.map((locale) => <button key={locale} name="language" value={locale} className="border border-white/15 px-2 py-1">{locale}</button>)}
      </form>
      <form action={savePortalSettings} className="space-y-3">
        <input type="hidden" name="language" value={language} />
        {blocks.map((block: { key: string; enabled?: boolean; order?: number }, index: number) => (
          <div key={block.key} className="flex items-center gap-3 text-sm">
            <input type="checkbox" name={`enabled_${block.key}`} defaultChecked={block.enabled !== false} disabled={block.key === "list"} />
            <span className="w-48">{LABELS[block.key] ?? block.key}</span>
            {block.key === "videos" ? <>
              <input name="order_videos" type="hidden" defaultValue={block.order ?? index} />
              <span className="text-xs text-paper/60">Posições abaixo</span>
            </> : <input name={`order_${block.key}`} type="number" defaultValue={block.order ?? index} className="admin-control w-20 border px-2 py-1" />}
          </div>
        ))}
        <fieldset className="admin-panel grid gap-3 p-4 sm:grid-cols-2">
          <legend className="px-2 text-sm font-semibold">Posições dos vídeos fixados no fluxo</legend>
          <label className="grid gap-1 text-sm">Longo após artigos
            <input className="admin-control min-h-11 rounded border px-3 py-2" name="pin_horizontal_after" type="number" min={1} max={MAX_PIN_POSITION} required defaultValue={positions.horizontal} />
          </label>
          <label className="grid gap-1 text-sm">Curto após artigos
            <input className="admin-control min-h-11 rounded border px-3 py-2" name="pin_vertical_after" type="number" min={1} max={MAX_PIN_POSITION} required defaultValue={positions.vertical} />
          </label>
        </fieldset>
        <div className="flex gap-2">
          <button name="status" value="draft" className="border border-white/20 px-4 py-2 text-sm">Salvar rascunho</button>
          <button name="status" value="published" className="bg-white px-4 py-2 text-sm font-bold text-black">Publicar</button>
        </div>
      </form>
    </div>
  );
}
