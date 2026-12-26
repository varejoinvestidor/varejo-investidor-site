import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerRenderPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { isSupportedLocale, SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { saveFeaturedVideo, savePortalVideoPositions } from "../../../../../src/publisher/portal/actions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { MAX_PIN_POSITION, readFeedPositions, readFeedPlaybackPolicy } from "../../../../../src/publisher/portal/feed";

export default async function AdminFeaturedVideosPage({ searchParams }: { searchParams?: { id?: string; language?: string } }) {
  await requirePublisherManagerRenderPage();
  const db = createPublisherServiceClient();
  const id = searchParams?.id ?? "";
  const current = db && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
    ? (await db.from("article_featured_videos").select("*").eq("id", id).maybeSingle()).data : null;
  const requestedLanguage = current?.language ?? searchParams?.language ?? "pt";
  const language = isSupportedLocale(requestedLanguage) ? requestedLanguage : "pt";
  const [videoResult, galleryResult, settingsResult] = db ? await Promise.all([
    db.from("article_featured_videos").select("*").eq("language", language).order("pinned", { ascending: false }).order("updated_at", { ascending: false }).limit(100),
    db.from("article_featured_videos").select("show_in_gallery").limit(1),
    db.from("article_page_settings").select("blocks,status").eq("language", language).maybeSingle(),
  ]) : [null, null, null];
  const videos = videoResult?.data ?? [];
  const galleryReady = galleryResult != null && !galleryResult.error;
  const settings = settingsResult?.data;
  const positions = readFeedPositions(settings?.blocks);
  const policy = readFeedPlaybackPolicy(settings?.blocks);
  const history = db && current
    ? (await db.from("article_media_history").select("action, created_at").eq("entity", "video").eq("entity_id", current.id).order("created_at", { ascending: false }).limit(8)).data ?? []
    : [];
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <ArticlesPortalNav />
      <h2 className="font-serif text-3xl text-paper">Vídeos no fluxo de artigos</h2>
      <p className="text-sm text-paper/60">Fixe um vídeo longo e um curto por idioma. Eles aparecem entre os artigos nas posições escolhidas. Fixar outro do mesmo formato substitui o anterior, sem excluir o conteúdo ou o histórico.</p>
      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">Idioma da vitrine
          <select name="language" defaultValue={language} className="admin-control min-h-11 rounded border px-3 py-2">
            {SUPPORTED_LOCALES.map(locale => <option key={locale} value={locale}>{locale}</option>)}
          </select>
        </label>
        <button className="admin-control min-h-11 rounded border px-4 text-sm font-semibold">Consultar vídeos</button>
      </form>
      <form action={savePortalVideoPositions} className="admin-panel grid gap-3 p-4 sm:grid-cols-2">
        <input type="hidden" name="language" value={language} />
        <h3 className="font-semibold sm:col-span-2">Posições dos vídeos fixados · {language.toUpperCase()}</h3>
        <label className="grid gap-1 text-sm">Vídeo longo após quantos artigos
          <input className="admin-control min-h-11 rounded border px-3 py-2" type="number" name="pin_horizontal_after" min={1} max={MAX_PIN_POSITION} required defaultValue={positions.horizontal} />
        </label>
        <label className="grid gap-1 text-sm">Vídeo curto após quantos artigos
          <input className="admin-control min-h-11 rounded border px-3 py-2" type="number" name="pin_vertical_after" min={1} max={MAX_PIN_POSITION} required defaultValue={positions.vertical} />
        </label>
        <p className="text-sm text-paper/70 sm:col-span-2">As posições contam artigos, tanto no celular quanto no computador. {settings?.status === "draft" ? "A configuração está em rascunho; publique a configuração da página para aplicar." : "Salvar atualiza apenas a posição do idioma selecionado."}</p>
        <fieldset className="grid gap-3 sm:col-span-2">
          <legend className="font-semibold">Política de reprodução deste idioma</legend>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="allow_autoplay" defaultChecked={policy.autoplay} /> Permitir reprodução automática sem som ao rolar</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="allow_external_players" defaultChecked={policy.externalPlayers} /> Permitir players externos</label>
          <p className="text-xs text-paper/70">Esses controles editoriais não concedem consentimento em nome do visitante. O visitante precisa autorizar players externos em suas preferências de vídeo e pode revogar.</p>
        </fieldset>
        <button className="min-h-11 rounded border border-gold/30 bg-gold px-4 py-2 text-sm font-bold text-ink sm:col-span-2" disabled={!db || !!settingsResult?.error}>Salvar posições e reprodução</button>
      </form>
      <form action={saveFeaturedVideo} className="grid gap-3 border border-white/10 p-4 md:grid-cols-2">
        <input type="hidden" name="id" defaultValue={current?.id ?? ""} />
        <select name="language" defaultValue={current?.language ?? language} className="border border-white/15 bg-transparent px-3 py-2">
          {SUPPORTED_LOCALES.map((locale) => <option key={locale} value={locale}>{locale}</option>)}
        </select>
        <select name="format" defaultValue={current?.format ?? "horizontal"} className="border border-white/15 bg-transparent px-3 py-2">
          <option value="horizontal">Vídeo longo 16:9</option>
          <option value="vertical">Vídeo curto 9:16</option>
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
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="pinned" defaultChecked={current?.pinned === true} /> Fixar no fluxo deste idioma e formato</label>
        {galleryReady ? <>
          <input type="hidden" name="gallery_enabled" value="yes" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="show_in_gallery" defaultChecked={current?.show_in_gallery === true} /> Autorizar no fluxo deste idioma quando não estiver fixado</label>
        </> : <p className="text-sm text-paper/60">A galeria ainda não está habilitada no banco.</p>}
        <input name="copy_to" placeholder="Duplicar para idiomas, separados por vírgula" className="border border-white/15 bg-transparent px-3 py-2" />
        <button className="min-h-11 rounded bg-gold px-4 py-2 text-sm font-bold text-ink md:col-span-2">Salvar vídeo / fixação</button>
      </form>
      {current?.source_url ? (
        <p className="text-sm"><a className="underline" href={current.source_url} target="_blank" rel="noreferrer">Pré-visualizar origem</a></p>
      ) : null}
      {history.length ? <p className="text-xs text-paper/50">Histórico: {history.map((item) => `${item.action} ${item.created_at}`).join(" · ")}</p> : null}
      {videoResult?.error ? <p role="status" className="text-sm text-paper/70">Não foi possível carregar os vídeos deste idioma.</p> : null}
      <ul className="space-y-2 text-sm">
        {videos.map((video) => (
          <li key={video.id}>
            <a href={`/admin/artigos/videos?id=${video.id}`} className="underline">{video.language} · {video.format === "horizontal" ? "longo" : "curto"} · {video.status}{video.pinned ? ` · fixado após ${positions[video.format === "vertical" ? "vertical" : "horizontal"]} artigos` : ""}{video.show_in_gallery ? " · autorizado no fluxo" : ""} · {video.title}</a>
          </li>
        ))}
        {!videos.length && !videoResult?.error ? <li>Nenhum vídeo cadastrado neste idioma.</li> : null}
      </ul>
    </div>
  );
}
