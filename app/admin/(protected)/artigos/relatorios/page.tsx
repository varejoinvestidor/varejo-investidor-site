import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerRenderPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { mediaBannerCtr, parseMediaReportCounts, readMediaReportCounts, unavailableMediaCounts } from "../../../../../src/publisher/articles/report-counts";
import { parseArticleReportDays } from "../../../../../src/publisher/articles/report-filters";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function AdminArticleReportsPage({ searchParams }: { searchParams?: { language?: string; device?: string; days?: string } }) {
  await requirePublisherManagerRenderPage();
  const db = createPublisherServiceClient();
  const days = parseArticleReportDays(searchParams?.days);
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const counts = await (async () => {
    if (!db) return unavailableMediaCounts();
    try {
      const { data, error } = await db.rpc("publisher_article_media_counts", {
        p_since: since, p_language: searchParams?.language || null, p_device: searchParams?.device || null,
      });
      if (!error) return parseMediaReportCounts(data);
      // Stay compatible with the schema before the reviewed migration, but do not bypass ACL failures.
      if (error.code !== "PGRST202" && error.code !== "42883") return unavailableMediaCounts();
    } catch {
      return unavailableMediaCounts();
    }
    return readMediaReportCounts(async (kind) => {
      let query = db.from("article_media_events").select("id", { count: "exact", head: true })
        .eq("kind", kind).gte("created_at", since);
      if (searchParams?.language) query = query.eq("language", searchParams.language);
      if (searchParams?.device) query = query.eq("device", searchParams.device);
      return query;
    });
  })();
  const display = (value: number | null) => value === null ? "N/D" : value.toLocaleString("pt-BR");
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <ArticlesPortalNav />
      <h2 className="font-serif text-3xl text-paper">Relatórios do portal</h2>
      <p className="text-sm text-paper/60">Visualizações da página e origem do tráfego continuam no VI Administrador. Aqui entram impressões, cliques de reprodução e cliques do banner registrados por esta página. Clique no WhatsApp não é entrada confirmada no canal. Tempo de visualização da plataforma externa não é coletado.</p>
      <form className="flex flex-wrap gap-2 text-sm">
        <select name="language" defaultValue={searchParams?.language ?? ""} className="border border-white/15 bg-transparent px-2 py-1">
          <option value="">Todos os idiomas</option>
          {SUPPORTED_LOCALES.map((locale) => <option key={locale} value={locale}>{locale}</option>)}
        </select>
        <select name="device" defaultValue={searchParams?.device ?? ""} className="border border-white/15 bg-transparent px-2 py-1">
          <option value="">Todos os dispositivos</option>
          <option value="desktop">Desktop</option>
          <option value="mobile">Mobile</option>
        </select>
        <select name="days" defaultValue={String(days)} className="border border-white/15 bg-transparent px-2 py-1">
          <option value="7">7 dias</option>
          <option value="30">30 dias</option>
          <option value="90">90 dias</option>
        </select>
        <button className="border border-white/20 px-3 py-1">Filtrar</button>
      </form>
      <ul className="space-y-2 text-sm">
        <li>Impressões do banner: {display(counts.banner_impression)}</li>
        <li>Cliques no banner: {display(counts.banner_click)}</li>
        <li>CTR do banner: {mediaBannerCtr(counts)}</li>
        <li>Cliques para reprodução: {display(counts.play_click)}</li>
        <li>Impressões de vídeo: {display(counts.video_impression)}</li>
      </ul>
    </div>
  );
}
