import type { AnalyticsSummary } from "../types";
import type { ReactNode } from "react";
import { analyticsMetric } from "./growthMetrics";

const block = "min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-5";
function Item({ name, value }: { name: string; value?: number | null }) {
  return <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
    <dt className="min-w-0 text-paper/75">{name}</dt>
    <dd className="shrink-0 tabular-nums font-semibold text-paper">{analyticsMetric(value)}</dd>
  </div>;
}
function Group({ title, children, description }: { title: string; children: ReactNode; description: string }) {
  return <section className={block}><h3 className="font-semibold text-paper">{title}</h3>
    <p className="mt-1 text-sm text-paper/70">{description}</p>
    <dl className="mt-4 space-y-3 text-sm">{children}</dl>
  </section>;
}
export function AdminGrowthOverview({ summary, publisherViews, periodLabel, publisherTopPaths }: {
  summary?: AnalyticsSummary | null; publisherViews?: number | null; periodLabel?: string; publisherTopPaths: boolean;
}) {
  return <section aria-labelledby="admin-growth-title" className="space-y-4">
    <header><h2 id="admin-growth-title" className="font-serif text-2xl text-paper">Alcance global e conversão</h2>
    <p className="mt-1 text-sm text-paper/70">Use 30, 60 ou 90 dias para acompanhar a trajetória. {periodLabel ? `Recorte atual: ${periodLabel} (Brasília).` : "Dados de telemetria indisponíveis neste recorte."} N/D indica ausência de evidência ou fonte, não zero.</p>
    <a href="/admin/vi-administrador/regioes" className="mt-2 inline-block text-sm font-semibold text-gold hover:underline">Ver países registrados e idiomas</a></header>
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      <Group title="Alcance" description="Navegadores são identificadores locais distintos, não pessoas, sessões nem a soma dos países.">
        <Item name="Visualizações registradas (histórico misto)" value={summary?.page_views} />
        <Item name="Navegadores registrados (histórico misto)" value={summary?.unique_sessions} />
        <Item name="Sessões (30 min) / pessoas únicas" />
        <Item name="Países confirmados por fonte" />
      </Group>
      <Group title="Aquisição" description={publisherTopPaths ? "O ranking abaixo usa contadores editoriais; não representa páginas de entrada, nem este período." : "O ranking abaixo mostra páginas visualizadas, não entradas; origem e busca não estão agregadas."}>
        <Item name="Visualizações de artigos (Publisher, acumuladas)" value={publisherViews} />
        <Item name="Sessões por origem de tráfego" />
        <p className="text-xs text-paper/65">Busca orgânica: consulte o painel independente do Search Console.</p>
        <Item name="Leitura completa comprovada" />
      </Group>
      <Group title="Conversão" description="Um clique não confirma ingresso no WhatsApp nem compra. Sem vínculo verificável, não atribuímos vendas ao site.">
        <Item name="Interações rastreadas (todas)" value={summary?.clicks} />
        <Item name="Cliques WhatsApp por nível/idioma" />
        <Item name="Ingressos WhatsApp confirmados" />
        <Item name="Vendas Elite atribuídas" />
      </Group>
      <Group title="Eficiência" description="Sem dados de custo e jornada no mesmo recorte, não calculamos retorno nem custo por aquisição. Requisições da Vercel não são visitas.">
        <Item name="Custo de infraestrutura no período" />
        <Item name="Custo por mil visualizações" />
        <Item name="Custo por aquisição confirmada" />
      </Group>
    </div>
  </section>;
}
