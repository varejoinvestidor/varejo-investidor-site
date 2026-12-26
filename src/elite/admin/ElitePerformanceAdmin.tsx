"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ELITE_LOT_SIZES, formatUsd, lotTableRows } from "../lotPips";
import type { EliteMonthlyReportRow } from "../types";
import type {AdminPerformanceSnapshot,PerformanceReadOnlyRow} from "./performanceSnapshot";
import { formatPipsDisplay } from "../pips";
import { EliteSchemaAlert } from "./EliteSchemaAlert";
import { ElitePerformanceCharts } from "./ElitePerformanceCharts";
import { ElitePeriodTrendChart } from "../ElitePeriodTrendChart";
import { EliteMonthlyConsolidatedPanel } from "./EliteMonthlyConsolidatedPanel";
import { EliteAdminAssetChart } from "./EliteAdminAssetChart";
import { EliteAdminMonthlyHeatmap } from "./EliteAdminMonthlyHeatmap";

type Props = {
  snapshot:AdminPerformanceSnapshot|null;
  monthly: EliteMonthlyReportRow[];
  loadError?: string | null;
};

export function ElitePerformanceAdmin({ snapshot, monthly, loadError }: Props) {
  const [lotAsset, setLotAsset] = useState(snapshot?.lotAsset ?? "EUR/USD");
  const [lotPips, setLotPips] = useState(snapshot?.lotPips ?? 100);
  const lotRows = useMemo(() => lotTableRows(lotAsset, lotPips), [lotAsset, lotPips]);
  if(!snapshot)return <div className="space-y-4">{loadError&&<EliteSchemaAlert message={loadError}/>}<p role="alert" className="admin-panel p-4 text-paper/75">Não foi possível verificar a totalidade dos sinais. Métricas indisponíveis (N/D), não representam zero operações.</p>{monthly.length>0&&<EliteMonthlyConsolidatedPanel monthly={monthly}/>}</div>;
  const {periods:performance,assetSlices,activeCount,saved:opsSlice,recentClosed}=snapshot;
  return (
    <div className="w-full min-w-0 space-y-8">
      {loadError ? <EliteSchemaAlert message={loadError} /> : null}

      <p className="text-xs text-paper/65">{snapshot.count} operações conferidas no servidor; métricas calculadas sobre a base completa.</p>

      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gold">Desempenho (espelho do site)</h3>
        <p className="text-xs text-paper/55">
          Métricas calculadas a partir de <strong className="text-paper/80">elite_operations</strong> com &quot;Exibir no
          relatório público&quot;. O site em{" "}
          <a href="/relatorio-elite" className="text-gold hover:underline" target="_blank" rel="noreferrer">
            /relatorio-elite
          </a>{" "}
          usa os mesmos dados (revalidação a cada save no admin).
        </p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {performance.map((p) => (
            <article key={p.key} className="rounded-xl border border-gold/20 bg-black/40 p-5">
              <p className="text-xs font-black uppercase tracking-wider text-gold">{p.label}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-2 border-b border-white/8 pb-1.5">
                  <dt className="text-paper/50">Operações</dt>
                  <dd className="font-mono font-bold tabular-nums">{p.operations}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/8 pb-1.5">
                  <dt className="text-paper/50">Finalizadas</dt>
                  <dd className="font-mono tabular-nums">{p.closed}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/8 pb-1.5">
                  <dt className="text-paper/50">Taxa de acerto</dt>
                  <dd className="font-mono text-rise">{p.winRate}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-paper/50">Pips</dt>
                  <dd className={`font-mono font-bold tabular-nums ${p.pips >= 0 ? "text-rise" : "text-fall"}`}>
                    {formatPipsDisplay(p.pips)}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        <p className="text-xs text-paper/45">
          Em andamento agora: <span className="font-mono text-gold">{activeCount}</span> sinal(is) público(s).
        </p>
        <ElitePeriodTrendChart snapshotTrend={snapshot.trend} />
      </section>

      <section className="grid min-w-0 gap-6 rounded-xl border border-gold/20 bg-black/25 p-3 sm:p-6 lg:grid-cols-2">
        <article className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gold">Distribuição por ativo</h3>
          <EliteAdminAssetChart data={assetSlices} />
        </article>
        <article className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gold">Histórico mensal</h3>
          <EliteAdminMonthlyHeatmap monthly={monthly} />
        </article>
      </section>

      <ElitePerformanceCharts snapshot={snapshot.charts} />

      <section id="sinais-salvos" className="scroll-mt-4 space-y-3 rounded-xl border border-line/12 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/55">Sinais salvos</h3>
          <p className="text-xs text-paper/45">
            {snapshot.allActiveCount} em andamento · exibindo {opsSlice.length} de {snapshot.count}
          </p>
        </div>
        <p className="text-[11px] text-paper/40">Em andamento ficam sempre no topo. Nº do sinal conforme cadastro/planilha.</p>
        <ReadOnlyOperationCards rows={opsSlice}/>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="text-xs uppercase tracking-wider text-paper/45">
              <tr>
                <th className="px-2 py-2 text-left">Sinal</th>
                <th className="px-2 py-2 text-left">Ativo</th>
                <th className="px-2 py-2">Dir.</th>
                <th className="px-2 py-2 text-right">Pips</th>
                <th className="px-2 py-2">Mês</th>
                <th className="px-2 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {opsSlice.map((row) => {
                const pips = row.pips;
                const pipClass = row.status === "active" ? "text-gold" : pips > 0 ? "text-rise" : pips < 0 ? "text-fall" : "text-paper/60";
                return (
                  <tr
                    key={row.id}
                    className={`border-t border-line/5 ${row.status === "active" ? "bg-rise/8" : ""}`}
                  >
                    <td className="px-2 py-2 font-mono font-bold text-gold">{row.signal_number ?? "—"}</td>
                    <td className="px-2 py-2 font-mono">{row.asset}</td>
                    <td className="px-2 py-2">{row.direction}</td>
                    <td className={`px-2 py-2 text-right font-mono tabular-nums ${pipClass}`}>
                      {row.status === "active" ? "—" : formatPipsDisplay(pips)}
                    </td>
                    <td className="px-2 py-2 text-paper/55">{row.report_month}</td>
                    <td className="px-2 py-2 text-xs">{row.outcome}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {snapshot.count>0&&<nav aria-label="Paginação de sinais" className="flex flex-wrap items-center justify-between gap-3 border-t border-line/15 pt-3">
          <p className="text-xs text-paper/65">Página {snapshot.page} de {snapshot.pages} · {snapshot.from+1}–{snapshot.from+opsSlice.length} de {snapshot.count}</p>
          <div className="flex flex-wrap gap-2">
            {snapshot.page>1&&<Link href="/admin/relatorio-elite/desempenho#sinais-salvos" className="rounded border border-line/25 px-3 py-2 text-sm">Primeira</Link>}
            {snapshot.page>1&&<Link href={`/admin/relatorio-elite/desempenho?page=${snapshot.page-1}#sinais-salvos`} className="rounded border border-line/25 px-3 py-2 text-sm">Anterior</Link>}
            {snapshot.page<snapshot.pages&&<Link href={`/admin/relatorio-elite/desempenho?page=${snapshot.page+1}#sinais-salvos`} className="rounded border border-gold/30 px-3 py-2 text-sm text-gold">Próxima</Link>}
            {snapshot.page<snapshot.pages&&<Link href={`/admin/relatorio-elite/desempenho?page=${snapshot.pages}#sinais-salvos`} className="rounded border border-line/25 px-3 py-2 text-sm">Última</Link>}
          </div>
        </nav>}
      </section>

      <section className="space-y-3 rounded-xl border border-line/12 p-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-paper/55">Últimos trades fechados (público)</h3>
        <p className="text-[11px] text-paper/40">
          Ordenado por nº do sinal (mais recentes primeiro). Datas inválidas no banco usam o mês do relatório.
        </p>
        <ReadOnlyOperationCards rows={recentClosed} recent/>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-xs uppercase tracking-wider text-paper/45">
              <tr>
                <th className="px-2 py-2 text-left">Sinal</th>
                <th className="px-2 py-2 text-left">Ativo</th>
                <th className="px-2 py-2">Data</th>
                <th className="px-2 py-2">Resultado</th>
                <th className="px-2 py-2 text-right">Pips</th>
              </tr>
            </thead>
            <tbody>
              {recentClosed.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-2 py-6 text-center text-paper/40">
                    Nenhum trade fechado público ainda.
                  </td>
                </tr>
              ) : (
                recentClosed.map((row) => (
                  <tr key={row.id} className="border-t border-line/5">
                    <td className="px-2 py-2 font-mono text-gold">{row.signal_number ?? "—"}</td>
                    <td className="px-2 py-2 font-mono">{row.asset}</td>
                    <td className="px-2 py-2 text-paper/55">{row.date}</td>
                    <td className="px-2 py-2 text-xs">{row.outcome}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">
                      {row.pipsLabel}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <EliteMonthlyConsolidatedPanel
        monthly={monthly}
        title="Consolidado mensal (banco)"
        subtitle="Recalculado ao salvar sinais. Cards por ano com ativos resumidos."
      />

      <section className="min-w-0 space-y-4 rounded-xl border border-gold/15 p-3 sm:p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gold">Tabela lote × pips (USD aprox.)</h3>
        <p className="text-xs text-paper/50">
          Conversão educacional por tamanho de lote. Ajuste ativo e pips para estimar resultado em dólar (1 lote padrão forex
          ≈ $10/pip em pares USD, conforme par).
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-paper/50">
            Ativo
            <input
              value={lotAsset}
              onChange={(e) => setLotAsset(e.target.value.toUpperCase())}
              className="mt-1 w-full rounded border border-line/15 bg-[#0a0a0a] px-3 py-2 text-sm font-mono"
            />
          </label>
          <label className="block text-xs text-paper/50">
            Pips do resultado
            <input
              type="number"
              value={lotPips}
              onChange={(e) => setLotPips(Number(e.target.value))}
              className="mt-1 w-full rounded border border-line/15 bg-[#0a0a0a] px-3 py-2 text-sm font-mono"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-0 text-sm">
            <thead className="text-xs uppercase tracking-wider text-paper/45">
              <tr>
                <th className="px-3 py-2 text-left">Lote</th>
                <th className="px-3 py-2 text-right">USD (aprox.)</th>
              </tr>
            </thead>
            <tbody>
              {lotRows.map((row) => (
                <tr key={row.lot} className="border-t border-line/8">
                  <td className="px-3 py-2 font-mono">{row.lot}</td>
                  <td className={`px-3 py-2 text-right font-mono tabular-nums ${row.usd >= 0 ? "text-rise" : "text-fall"}`}>
                    {formatUsd(row.usd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-paper/40">Lotes sugeridos: {ELITE_LOT_SIZES.join(", ")}.</p>
      </section>
    </div>
  );
}


function ReadOnlyOperationCards({rows,recent=false}:{rows:PerformanceReadOnlyRow[];recent?:boolean}){
 return <ul className="grid gap-2 md:hidden">
  {rows.length===0&&<li className="rounded border border-line/15 p-3 text-sm text-paper/60">{recent?"Nenhum trade fechado público ainda.":"Nenhum sinal cadastrado."}</li>}
  {rows.map(row=>{
   const result={pips:row.pips,label:row.pipsLabel};
   const pipClass=row.status==="active"?"text-gold":result.pips>0?"text-rise":result.pips<0?"text-fall":"text-paper/75";
   return <li key={row.id} className="min-w-0 space-y-2 rounded-lg border border-line/15 p-3">
    <div className="flex flex-wrap items-baseline justify-between gap-2"><strong className="font-mono text-gold">#{row.signal_number??"—"} · {row.asset}</strong><span className={`font-mono font-bold ${pipClass}`}>{row.status==="active"?"—":recent?result.label:formatPipsDisplay(result.pips)}</span></div>
    <dl className="grid grid-cols-2 gap-x-2 gap-y-2 text-xs">
     {!recent&&<div><dt className="text-paper/55">Direção</dt><dd>{row.direction}</dd></div>}
     <div><dt className="text-paper/55">{recent?"Data":"Mês"}</dt><dd>{recent?row.date:row.report_month}</dd></div>
     <div><dt className="text-paper/55">{recent?"Resultado":"Status"}</dt><dd>{row.outcome}</dd></div>
    </dl>
   </li>
  })}
 </ul>
}
