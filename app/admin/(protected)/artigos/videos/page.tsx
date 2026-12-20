import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { saveFeaturedVideo } from "../../../../../src/publisher/portal/actions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function AdminFeaturedVideosPage({ searchParams }: { searchParams?: { id?: string } }) {
  await requirePublisherManagerPage();
  const db = createPublisherServiceClient();
  const videos = db ? (await db.from("article_featured_videos").select("*").order("updated_at", { ascending: false }).limit(80)).data ?? [] : [];
  const galleryReady = db ? !(await db.from("article_featured_videos").select("show_in_gallery").limit(1)).error : false;
  const current = videos.find((video) => video.id === searchParams?.id);
  const history = db && current
    ? (await db.from("article_media_history").select("action, created_at").eq("entity", "video").eq("entity_id", current.id).order("created_at", { ascending: false }).limit(8)).data ?? []
    : [];
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <ArticlesPortalNav />
      <h2 className="font-serif text-3xl text-paper">Vídeos em destaque</h2>
      <p className="text-sm text-paper/60">Um vídeo horizontal e um vertical publicados por idioma. Fixar outro do mesmo formato substitui o destaque e mantém o histórico.</p>
      <form action={saveFeaturedVideo} className="grid gap-3 border border-white/10 p-4 md:grid-cols-2">
        <input type="hidden" name="id" defaultValue={current?.id ?? ""} />
        <select name="language" defaultValue={current?.language ?? "pt"} className="border border-white/15 bg-transparent px-3 py-2">
          {SUPPORTED_LOCALES.map((locale) => <option key={locale} value={locale}>{locale}</option>)}
        </select>
        <select name="format" defaultValue={current?.format ?? "horizontal"} className="border border-white/15 bg-transparent px-3 py-2">
          <option value="horizontal">Horizontal 16:9</option>
          <option value="vertical">Vertical 9:16</option>
        </select>
        <input name="platform" defaultValue={current?.platform ?? "youtube"} placeholder="Plataforma" className="border border-white/15 bg-transparent px-3 py-2" />
        <select name="status" defaultValue={current?.status ?? "draft"} className="border border-white/15 bg-transparent px-3 py-2">
          <option value="draft">Rascunho</option>
          <option value="published">Publicado</option>
          <option value="archived">Arquivado</option>
        </select>
        <input name="source_url" required defaultValue={current?.source_url ?? ""} placeholder="URL do vídeo" className="border border-white/15 bg-transparent px-3 py-2 md:col-span-2" />
        <input name="embed_url" defaultValue={current?.embed_url ?? ""} placeholder="URL de incorporação, se houver" className="border border-white/15 bg-transparent px-3 py-2 md:col-span-2" />
        <input name="title" required defaultValue={current?.title ?? ""} placeholder="Título" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="category" defaultValue={current?.category ?? ""} placeholder="Categoria" className="border border-white/15 bg-transparent px-3 py-2" />
        <textarea name="description" defaultValue={current?.description ?? ""} placeholder="Descrição" className="border border-white/15 bg-transparent px-3 py-2 md:col-span-2" />
        <input name="thumbnail_url" defaultValue={current?.thumbnail_url ?? ""} placeholder="Thumbnail https" className="border border-white/15 bg-transparent px-3 py-2 md:col-span-2" />
        <input name="duration_label" defaultValue={current?.duration_label ?? ""} placeholder="Duração" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="published_on" type="date" defaultValue={current?.published_on ?? ""} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="starts_at" type="datetime-local" defaultValue={current?.starts_at?.slice(0, 16) ?? ""} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="ends_at" type="datetime-local" defaultValue={current?.ends_at?.slice(0, 16) ?? ""} className="border border-white/15 bg-transparent px-3 py-2" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="pinned" defaultChecked={current?.pinned ?? true} /> Fixar neste idioma</label>
        {galleryReady ? <>
          <input type="hidden" name="gallery_enabled" value="yes" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="show_in_gallery" defaultChecked={current?.show_in_gallery === true} /> Incluir em Mais vídeos deste idioma, quando não estiver fixado</label>
        </> : <p className="text-sm text-paper/60">A galeria ainda não está habilitada no banco.</p>}
        <input name="copy_to" placeholder="Duplicar para idiomas, separados por vírgula" className="border border-white/15 bg-transparent px-3 py-2" />
        <button className="bg-white px-4 py-2 text-sm font-bold text-black md:col-span-2">Salvar</button>
      </form>
      {current?.source_url ? (
        <p className="text-sm"><a className="underline" href={current.source_url} target="_blank" rel="noreferrer">Pré-visualizar origem</a></p>
      ) : null}
      {history.length ? <p className="text-xs text-paper/50">Histórico: {history.map((item) => `${item.action} ${item.created_at}`).join(" · ")}</p> : null}
      <ul className="space-y-2 text-sm">
        {videos.map((video) => (
          <li key={video.id}>
            <a href={`/admin/artigos/videos?id=${video.id}`} className="underline">{video.language} · {video.format} · {video.status}{video.pinned ? " · fixado" : ""}{video.show_in_gallery ? " · autorizado para a galeria" : ""} · {video.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
