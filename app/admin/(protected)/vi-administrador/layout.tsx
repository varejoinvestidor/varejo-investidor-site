import { ViAnalyticsLiveRefresh } from "../../../../src/analytics/admin/ViAnalyticsLiveRefresh";
import { ViAnalyticsSchemaAlert } from "../../../../src/analytics/admin/ViAnalyticsSchemaAlert";
import { AdminBrand } from "../../../../src/publisher/admin/AdminBrand";
import { ViAnalyticsSubnav } from "../../../../src/analytics/admin/ViAnalyticsSubnav";
import { probeViAnalyticsSchema } from "../../../../src/analytics/ensureSchema";
import { requireSiteAnalyticsPage } from "../../../../src/publisher/admin/requireAdminPage";

export const revalidate = 60;

export default async function ViAdministradorLayout({ children }: { children: React.ReactNode }) {
  await requireSiteAnalyticsPage();
  const schema = await probeViAnalyticsSchema();

  return (
    <div className="mx-auto w-full min-w-0 max-w-[100rem] space-y-6 sm:space-y-8">
      <header className="space-y-4">
        <AdminBrand subtitle="VI Administrador" href="/admin/vi-administrador" />
        <h2 className="font-serif text-3xl tracking-tight text-paper">Dados do site</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-paper/60">
          Páginas mais vistas, CTAs mais clicados, regiões e países, e relatórios de acesso (diário, semanal e mensal).
          Telemetria respeita rotas públicas, o painel admin não é contabilizado.
        </p>
      </header>

      {schema !== "ok" ? (
        <ViAnalyticsSchemaAlert state={schema} />
      ) : null}

      <ViAnalyticsLiveRefresh enabled={schema === "ok" || schema === "partial"} />

      <ViAnalyticsSubnav />
      {schema === "unavailable" ? null : children}
    </div>
  );
}
