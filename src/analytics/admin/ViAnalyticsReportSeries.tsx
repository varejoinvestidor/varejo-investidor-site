"use client";

import { useState } from "react";
import { AnalyticsAccessChart } from "./ViAnalyticsCharts";
import { REPORT_GRAINS, reportSeriesCsv, type ReportGrain } from "./reportModel";
import type { AnalyticsTimeseriesRow } from "../types";

const METRICS = [
  { key: "page_views", label: "Visualizações" },
  { key: "clicks", label: "Cliques" },
  { key: "unique_sessions", label: "Sessões registradas" },
] as const;
const number = new Intl.NumberFormat("pt-BR");

export function ViAnalyticsReportSeries({ rows, grain, period }: {
  rows: AnalyticsTimeseriesRow[];
  grain: ReportGrain;
  period: string;
}) {
  const [metric, setMetric] = useState<(typeof METRICS)[number]["key"]>("page_views");
  const bucket = REPORT_GRAINS.find(({ key }) => key === grain)?.bucket ?? "Dia";
  const tableDate = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

  function exportCsv() {
    const blob = new Blob([reportSeriesCsv(rows, grain)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `varejo-investidor-acessos-${period}-${grain}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mt-4 min-w-0 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1 text-xs font-semibold text-paper/65">
          Métrica do gráfico
          <select
            className="min-h-[44px] max-w-full rounded-lg border border-line/20 bg-ink px-3 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            value={metric}
            onChange={(e) => setMetric(e.target.value as (typeof METRICS)[number]["key"])}
          >
            {METRICS.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <button
          type="button"
          onClick={exportCsv}
          className="min-h-[44px] rounded-lg border border-gold/35 bg-gold/10 px-4 text-sm font-semibold text-gold hover:bg-gold/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        >
          Baixar CSV
        </button>
      </div>
      <AnalyticsAccessChart data={rows} grain={grain} metric={metric} />
      <div className="overflow-x-auto rounded-lg border border-line/15" tabIndex={0} role="region" aria-label="Tabela da evolução no período">
        <table className="min-w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-paper/[0.04] text-xs uppercase tracking-wider text-paper/65">
            <tr>
              <th scope="col" className="px-3 py-3">{bucket}</th>
              {METRICS.map(({ key, label }) => <th key={key} scope="col" className="px-3 py-3 text-right">{label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/10 text-paper/80">
            {rows.map((row) => (
              <tr key={row.bucket}>
                <th scope="row" className="px-3 py-2 font-medium"><time dateTime={row.bucket}>{tableDate.format(new Date(`${row.bucket}T12:00:00Z`))}</time></th>
                {METRICS.map(({ key }) => <td key={key} className="px-3 py-2 text-right tabular-nums">{number.format(row[key])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-relaxed text-paper/60">
        O CSV exporta apenas a tabela agregada. Uma mesma sessão pode aparecer em mais de uma linha, por isso a soma
        das linhas pode ser diferente do total de sessões do período.
      </p>
    </div>
  );
}
