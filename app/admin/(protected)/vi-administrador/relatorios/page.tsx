import Link from "next/link";
import { Suspense } from "react";
import { AnalyticsShareBar } from "../../../../../src/analytics/admin/ViAnalyticsCharts";
import { ViAnalyticsPeriodNav } from "../../../../../src/analytics/admin/ViAnalyticsPeriodNav";
import { ViAnalyticsReportSeries } from "../../../../../src/analytics/admin/ViAnalyticsReportSeries";
import {
  fetchAnalyticsByRegionResult,
  fetchAnalyticsSummary,
  fetchAnalyticsTimeseriesResult,
  probeAnalyticsSchema,
} from "../../../../../src/analytics/admin/queries";
import { buildReportWindows, compareReportValue, formatReportWindow, REPORT_GRAINS, reportGrain } from "../../../../../src/analytics/admin/reportModel";
import { analyticsSchemaHasEvents, analyticsSchemaHasRegions } from "../../../../../src/analytics/admin/schemaState";
import { regionLabel } from "../../../../../src/analytics/regions";

type Props = { searchParams?: { period?: string; grain?: string } };
const number = new Intl.NumberFormat("pt-BR");
const card = "min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-6";

export default async function ViAdministradorRelatoriosPage({ searchParams }: Props) {
  const { range, currentThrough, previousFrom, previousThrough } = buildReportWindows(searchParams?.period);
  const grain = reportGrain(searchParams?.grain, range.grain);
  const schema = await probeAnalyticsSchema();
  const hasEvents = analyticsSchemaHasEvents(schema);
  const hasRegions = analyticsSchemaHasRegions(schema);

  const [summary, previous, series, regions] = hasEvents
    ? await Promise.all([
        fetchAnalyticsSummary(range.from, currentThrough),
        fetchAnalyticsSummary(previousFrom, previousThrough),
        fetchAnalyticsTimeseriesResult(range.from, currentThrough, grain),
        hasRegions ? fetchAnalyticsByRegionResult(range.from, currentThrough, 8) : null,
      ])
    : [null, null, null, null] as const;

  const maxRegion = regions ? Math.max(1, ...regions.map(({ page_views }) => page_views)) : 1;

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <section className={card} aria-labelledby="reports-title">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <div className="min-w-0">
            <h3 id="reports-title" className="font-serif text-2xl tracking-tight text-paper">Relatório de acessos</h3>
            <p className="mt-1 text-sm text-paper/65">Veja o alcance do site, compare períodos ou baixe os dados agregados.</p>
          </div>
          <Suspense fallback={null}><ViAnalyticsPeriodNav preserve={["grain"]} /></Suspense>
        </div>
        <dl className="mt-4 grid min-w-0 gap-x-6 gap-y-2 border-t border-line/15 pt-4 text-xs leading-relaxed sm:grid-cols-2">
          <div><dt className="font-semibold text-paper">Período selecionado (Brasília)</dt><dd className="text-paper/65">{formatReportWindow(range.from, currentThrough)}</dd></div>
          <div><dt className="font-semibold text-paper">Comparação: período anterior de mesma duração</dt><dd className="text-paper/65">{formatReportWindow(previousFrom, previousThrough)}</dd></div>
        </dl>
      </section>

      {!hasEvents || !summary ? (
        <p role="status" className={`${card} text-sm text-paper/65`}>
          {hasEvents ? "Não foi possível carregar o resumo. Os dados disponíveis continuam abaixo." :
            schema === "unconfigured" ? "A conexão do painel com os dados de acesso não está configurada." :
            "As tabelas de acessos ainda não estão disponíveis no banco. O relatório não substitui dados ausentes por zeros."}
        </p>
      ) : null}

      <section aria-label="Indicadores do período" className="grid min-w-0 gap-3 sm:grid-cols-3">
        <SummaryCard title="Visualizações" value={summary?.page_views} previous={previous?.page_views} />
        <SummaryCard title="Cliques" value={summary?.clicks} previous={previous?.clicks} />
        <SummaryCard title="Sessões registradas" value={summary?.unique_sessions} previous={previous?.unique_sessions} hint="Identificadores de navegação distintos; não equivalem a pessoas." />
      </section>

      <section className={card} aria-labelledby="report-series-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id="report-series-title" className="text-base font-semibold text-paper">Evolução dos acessos</h3>
            <p className="mt-1 text-sm text-paper/65">O período define o corte; dia, semana ou mês define o agrupamento.</p>
          </div>
          <nav aria-label="Agrupar acessos por" className="flex flex-wrap gap-2">
            {REPORT_GRAINS.map(({ key, label }) => (
              <Link key={key} href={`?period=${range.key}&grain=${key}`} prefetch={false}
                aria-current={key === grain ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-md border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold ${key === grain ? "border-gold/30 bg-gold/10 text-gold" : "border-line/20 text-paper/70 hover:text-paper"}`}
              >{label}</Link>
            ))}
          </nav>
        </div>
        {!hasEvents ? <p className="mt-4 text-sm text-paper/65">Nenhuma série disponível.</p> :
          series === null ? <p className="mt-4 text-sm text-paper/65" role="status">Não foi possível carregar a evolução deste período.</p> :
          series.length === 0 ? <p className="mt-4 text-sm text-paper/65">Nenhum evento registrado neste recorte.</p> :
          <ViAnalyticsReportSeries rows={series} grain={grain} period={range.key} />}
      </section>

      <section className={card} aria-labelledby="report-regions-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="report-regions-title" className="text-base font-semibold text-paper">Regiões no período</h3>
            <p className="mt-1 text-sm text-paper/65">Até oito regiões ordenadas por visualizações.</p>
          </div>
          <Link href={`/admin/vi-administrador/regioes?period=${range.key}`} prefetch={false} className="text-sm font-semibold text-gold underline">Abrir relatório por região</Link>
        </div>
        {regions?.length ? (
          <div className="mt-5 grid min-w-0 gap-4 md:grid-cols-2">
            {regions.map((row) => (
              <AnalyticsShareBar key={row.region_id} label={row.region_label || regionLabel(row.region_id)} value={row.page_views} max={maxRegion} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-paper/65">
            {!hasRegions ? "Dados regionais não estão configurados." : regions === null ? "Não foi possível carregar os dados regionais." : "Nenhum acesso regional registrado neste recorte."}
          </p>
        )}
      </section>

      <p className="text-sm text-paper/65">
        Para ver quais botões e campanhas receberam mais cliques, abra{" "}
        <Link href={`/admin/vi-administrador/cliques?period=${range.key}`} prefetch={false} className="font-semibold text-gold underline">Cliques &amp; CTAs</Link>.
      </p>
    </div>
  );
}

function SummaryCard({ title, value, previous, hint }: { title: string; value?: number; previous?: number; hint?: string }) {
  const delta = compareReportValue(value, previous);
  return (
    <div className={card}>
      <h4 className="text-sm font-semibold text-paper/75">{title}</h4>
      <p className="mt-1 break-words font-serif text-3xl tabular-nums text-paper">{value === undefined ? "—" : number.format(value)}</p>
      <p className="mt-2 text-xs leading-relaxed text-paper/65">
        <span className="font-semibold text-paper">
          {delta.direction === "up" ? "↑ " : delta.direction === "down" ? "↓ " : ""}{delta.text}
        </span>
        {previous !== undefined ? ` · Anterior: ${number.format(previous)}` : ""}
      </p>
      {hint ? <p className="mt-2 text-xs leading-relaxed text-paper/60">{hint}</p> : null}
    </div>
  );
}
