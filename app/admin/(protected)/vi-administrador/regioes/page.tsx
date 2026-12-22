import Link from "next/link";
import { Suspense } from "react";
import { AnalyticsShareBar } from "../../../../../src/analytics/admin/ViAnalyticsCharts";
import { ViAnalyticsGeoGlobe } from "../../../../../src/analytics/admin/ViAnalyticsGeoGlobe";
import { ViAnalyticsPeriodNav } from "../../../../../src/analytics/admin/ViAnalyticsPeriodNav";
import { analyticsSchemaHasRegions } from "../../../../../src/analytics/admin/schemaState";
import { loadAnalyticsGeoReport, probeAnalyticsSchema } from "../../../../../src/analytics/admin/queries";
import { regionLabel } from "../../../../../src/analytics/regions";
import type { AnalyticsPeriodKey } from "../../../../../src/analytics/types";

type Props = { searchParams?: { period?: string } };

export default async function ViAdministradorRegioesPage({ searchParams }: Props) {
  const period = (searchParams?.period ?? "30d") as AnalyticsPeriodKey;
  const schema = await probeAnalyticsSchema();
  const report = analyticsSchemaHasRegions(schema) ? await loadAnalyticsGeoReport(period, true) : null;

  const maxRegion = report?.byRegion[0]?.page_views ?? 1;
  const maxLocale = report?.byLocale[0]?.page_views ?? 1;
  const totalViews = report?.summary?.page_views ?? 0;

  return (
    <div className="space-y-8">
      <Suspense fallback={null}>
        <ViAnalyticsPeriodNav />
      </Suspense>

      <ViAnalyticsGeoGlobe
        countries={report?.byCountry ?? []}
        totalViews={report?.summary?.page_views ?? null}
        countryLimit={report?.countryLimit ?? 100}
        countryAvailable={report?.countryAvailable ?? false}
        period={report?.range.label ?? "Período selecionado"}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <GeoPanel title="Macro-regiões" subtitle={`${report?.range.label ?? "—"} · ${totalViews.toLocaleString("pt-BR")} views`}>
          {report?.byRegion.length ? (
            report.byRegion.map((row) => (
              <AnalyticsShareBar
                key={row.region_id}
                label={row.region_label || regionLabel(row.region_id)}
                value={row.page_views}
                max={maxRegion}
                hint={`${row.unique_sessions.toLocaleString("pt-BR")} navegadores · ${row.clicks.toLocaleString("pt-BR")} cliques`}
              />
            ))
          ) : (
            <EmptyGeo />
          )}
        </GeoPanel>

        <GeoPanel title="Idioma do site (locale)" subtitle="Segmento da URL ou pt quando sem prefixo">
          {report?.byLocale.length ? (
            report.byLocale.map((row) => (
              <AnalyticsShareBar
                key={row.locale}
                label={row.locale === "—" ? "Indefinido" : row.locale}
                value={row.page_views}
                max={maxLocale}
                hint={`${row.unique_sessions.toLocaleString("pt-BR")} navegadores`}
              />
            ))
          ) : (
            <EmptyGeo />
          )}
        </GeoPanel>
      </section>

      <section className="rounded-xl border border-gold/20 bg-gold/[0.06] p-5 text-sm text-paper/70">
        <p>
          Combine com{" "}
          <Link href="/admin/vi-administrador/relatorios" className="text-gold hover:underline">
            Relatórios
          </Link>{" "}
          para série temporal e exportação manual das tabelas.
        </p>
      </section>
    </div>
  );
}

function GeoPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line/12 bg-paper/[0.02] p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-paper/70">{title}</h3>
      <p className="mt-1 text-xs text-paper/45">{subtitle}</p>
      <div className="mt-5 grid gap-4">{children}</div>
    </div>
  );
}

function EmptyGeo() {
  return <p className="text-sm text-paper/50">Nenhum dado no período ou migration de regiões pendente.</p>;
}
