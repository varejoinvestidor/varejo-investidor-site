import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function AdminArticleReportsPage(
  props: { searchParams?: Promise<{ language?: string; device?: string; days?: string }> }
) {
  const searchParams = await props.searchParams;
  await requirePublisherManagerPage();
  const db = createPublisherServiceClient();
  const days = Number(searchParams?.days || 30);
  const since = new Date(Date.now() - days * 86400000).toISOString();
  let query = db?.from("article_media_events").select("kind, language, device, target_id").gte("created_at", since);
  if (searchParams?.language) query = query?.eq("language", searchParams.language);
  if (searchParams?.device) query = query?.eq("device", searchParams.device);
  const rows = query ? (await query.limit(5000)).data ?? [] : [];
  const count = (kind: string) => rows.filter((row) => row.kind === kind).length;
  const impressions = count("banner_impression");
  const clicks = count("banner_click");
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
        <li>Impressões do banner: {impressions}</li>
        <li>Cliques no banner: {clicks}</li>
        <li>CTR do banner: {impressions ? `${((clicks / impressions) * 100).toFixed(1)}%` : "sem base"}</li>
        <li>Cliques para reprodução: {count("play_click")}</li>
        <li>Impressões de vídeo: {count("video_impression")}</li>
      </ul>
    </div>
  );
}
