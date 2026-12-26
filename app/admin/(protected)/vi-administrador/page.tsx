import { AdminGrowthOverview } from "../../../../src/analytics/admin/AdminGrowthOverview";
import { Suspense } from "react";
import { ArticleEngagementPanel } from "../../../../src/analytics/admin/ArticleEngagementPanel";
import { SearchConsolePanel } from "../../../../src/analytics/admin/SearchConsolePanel";
import { ViConsentAnalyticsPanel } from "../../../../src/analytics/admin/ViConsentAnalyticsPanel";
import { loadConsentPanel } from "../../../../src/analytics/admin/loadConsentPanel";
import { requireSiteAnalyticsPage } from "../../../../src/publisher/admin/requireAdminPage";
import { AnalyticsAccessChart, AnalyticsShareBar } from "../../../../src/analytics/admin/ViAnalyticsCharts";
import { ViAnalyticsPeriodNav } from "../../../../src/analytics/admin/ViAnalyticsPeriodNav";
import { analyticsSchemaHasEvents, analyticsSchemaHasRegions } from "../../../../src/analytics/admin/schemaState";
import { loadAnalyticsDashboard, probeAnalyticsSchema } from "../../../../src/analytics/admin/queries";
import { getDashboardCounts } from "../../../../src/publisher/supabase/server";
import type { AnalyticsPeriodKey } from "../../../../src/analytics/types";

type Props = { searchParams?: { period?: string } };

export default async function ViAdministradorOverviewPage({ searchParams }: Props) {
  const period = (searchParams?.period ?? "30d") as AnalyticsPeriodKey;
  await requireSiteAnalyticsPage();
  const [schema, publisherCounts, consent] = await Promise.all([probeAnalyticsSchema(), getDashboardCounts(), loadConsentPanel(period)]);
  const dashboard = analyticsSchemaHasEvents(schema) ? await loadAnalyticsDashboard(period) : null;

  const summary = dashboard?.summary;
  const lastRecorded = dashboard?.series.filter(row => row.page_views > 0).map(row => row.bucket).sort().at(-1);
  const maxPath = dashboard?.topPaths[0]?.views ?? 1;
  const maxClick = dashboard?.topClicks[0]?.clicks ?? 1;

  return (
    <div className="space-y-8">
      <Suspense fallback={null}>
        <ViAnalyticsPeriodNav />
      </Suspense>

      <ViConsentAnalyticsPanel data={consent} />
      <Suspense fallback={null}><ArticleEngagementPanel period={period} enabled={consent.state==="ready"} /></Suspense>
      <Suspense fallback={<p className="text-sm text-paper/65">Consultando dados consolidados da busca orgânica…</p>}><SearchConsolePanel period={period} /></Suspense>

      <AdminGrowthOverview summary={summary} publisherViews={publisherCounts?.views}
        periodLabel={dashboard?.range.label} publisherTopPaths={dashboard?.usingPublisherPaths ?? false} />

      <section className="min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-paper/70">Histórico de visualizações registradas</h3>
        {lastRecorded && <p className="mt-2 text-sm font-semibold text-paper/80">Último período com visualizações registradas: {new Intl.DateTimeFormat("pt-BR",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(lastRecorded.slice(0,10)+"T12:00:00Z"))}. {dashboard?.range.grain !== "day" ? "(início do agrupamento)" : ""}</p>}
        <p className="mt-2 text-xs text-paper/65">Datas sem registros não comprovam ausência de acessos. A medição atual depende de consentimento expresso. Inclui registros legados e a nova coleta quando disponível. Não compare diretamente o período anterior e posterior à adoção do consentimento em 22/12/2026.</p>
        {dashboard ? (
          <div className="mt-5">
            <AnalyticsAccessChart data={dashboard.series} grain={dashboard.range.grain} metric="page_views" from={dashboard.range.from.toISOString()} to={dashboard.range.to.toISOString()} />
          </div>
        ) : (
          <p className="mt-4 text-sm text-paper/55">Instale o schema para ver a série temporal.</p>
        )}
      </section>

      <section className="min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/70">Visualizações por região registrada</h3>
          <a href="/admin/vi-administrador/regioes" className="text-xs font-bold uppercase tracking-wider text-gold hover:underline">
            Ver completo →
          </a>
        </div>
        <p className="mt-2 text-xs text-paper/55">No histórico, o país pode ter sido inferido. Consulte a procedência na coleta consentida acima.</p>
        <div className="mt-5 grid gap-4">
          {analyticsSchemaHasRegions(schema) && dashboard?.byRegion.length ? (
            dashboard.byRegion.map((row) => (
              <AnalyticsShareBar
                key={row.region_id}
                label={row.region_label || row.region_id}
                value={row.page_views}
                max={dashboard.byRegion[0]?.page_views ?? 1}
              />
            ))
          ) : (
            <p className="text-sm text-paper/50">
              {schema === "partial"
                ? "Instale a migration de regiões para ver o mapa de acessos."
                : "Sem dados regionais ainda."}
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/70">Top páginas</h3>
          {dashboard?.usingPublisherPaths ? (
            <p className="mt-2 text-xs text-paper/45">
              Fonte automática: views em artigos (Publisher). A telemetria do site preenche assim que houver tráfego
              público.
            </p>
          ) : null}
          <div className="mt-5 grid gap-4">
            {dashboard?.topPaths.length ? (
              dashboard.topPaths.map((row) => (
                <AnalyticsShareBar key={row.path} label={row.path} value={row.views} max={maxPath} />
              ))
            ) : (
              <p className="text-sm text-paper/50">Nenhum dado ainda.</p>
            )}
          </div>
        </div>
        <div className="min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/70">Interações mais registradas</h3>
          <div className="mt-5 grid gap-4">
            {dashboard?.topClicks.length ? (
              dashboard.topClicks.map((row) => (
                <AnalyticsShareBar
                  key={row.element_key}
                  label={row.element_label ?? row.element_key}
                  value={row.clicks}
                  max={maxClick}
                />
              ))
            ) : (
              <p className="text-sm text-paper/50">Nenhum clique registrado.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
