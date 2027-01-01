"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { COVERAGE_LABELS, HISTORICAL_SIGNAL_REFERENCE, type HistoryCoverage, type CoverageStatus } from "./historyCoverage";
import { operationPageHref } from "./operationPaging";
import { EliteArchiveReview } from "./EliteArchiveReview";

const tone: Record<CoverageStatus, string> = {
  empty: "border-fall/30 bg-fall/10 text-fall",
  "current-empty": "border-line/30 text-paper/75",
  summary: "border-gold/30 bg-gold/10 text-gold",
  partial: "border-gold/30 bg-gold/10 text-gold",
  "no-summary": "border-line/30 text-paper/75",
  divergent: "border-gold/30 bg-gold/10 text-gold",
  private: "border-line/30 text-paper/75",
  unnumbered: "border-gold/30 bg-gold/10 text-gold",
  matching: "border-rise/25 bg-rise/5 text-rise",
};
const fmt = (n: number) => n.toLocaleString("pt-BR");
type Filter = "pending" | "all" | CoverageStatus;
const options: { value: Filter; label: string }[] = [
  { value: "pending", label: "Pendências" }, { value: "all", label: "Todos os meses" },
  ...Object.entries(COVERAGE_LABELS).map(([value, label]) => ({ value: value as CoverageStatus, label })),
];

export function EliteHistoryCoverage({ coverage, onRegister }: { coverage: HistoryCoverage; onRegister: (month: string) => void }) {
  const [year, setYear] = useState("all");
  const [filter, setFilter] = useState<Filter>("pending");
  const years = useMemo(() => Array.from(new Set(coverage.months.map(m => m.year))), [coverage]);
  const visible = coverage.months.filter(m =>
    (year === "all" || m.year === Number(year)) &&
    (filter === "all" || (filter === "pending" ? m.status !== "matching" && m.status !== "current-empty" : m.status === filter))
  );
  const count = (status: CoverageStatus) => coverage.months.filter(m => m.status === status).length;
  const stats = [
    { label: "Último número da sequência", value: coverage.sequenceUpperBound },
    { label: "Registros no banco", value: coverage.documented },
    { label: "Números oficiais identificados", value: coverage.assigned },
    { label: "Números ainda não identificados", value: coverage.missingNumbers },
    { label: "Registros sem número", value: coverage.unnumbered },
    { label: "Próximo número de novo sinal", value: coverage.nextSignal },
  ];
  return (
    <section id="controle-historico" className="space-y-5 rounded-2xl border border-line/20 p-4 sm:p-6">
      <div>
        <h3 className="font-serif text-2xl text-paper">Controle histórico de sinais</h3>
        <p className="mt-1 text-sm leading-relaxed text-paper/65">
          Agosto de 2018 até o mês atual. Consulte os registros individuais do Supabase e compare com os consolidados de cada mês.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map(s => <div key={s.label} className="rounded-lg border border-line/15 p-3">
          <p className="text-xs leading-4 text-paper/55">{s.label}</p>
          <p className="mt-2 text-xl font-bold tabular-nums text-paper">{fmt(s.value)}</p>
        </div>)}
      </div>
      <p className="text-xs leading-relaxed text-paper/55">
        A referência original de {fmt(HISTORICAL_SIGNAL_REFERENCE)} sinais foi informada pelo responsável em 29/12/2026. A sequência de acompanhamento avança conforme os números oficiais registrados no banco. Os números em falta são lacunas na numeração, não operações comprovadas. Não atribua números novos a sinais antigos sem conferir o original.
        {coverage.invalidMonths > 0 && " Há " + fmt(coverage.invalidMonths) + " registros fora do calendário ou com mês inválido; revise suas datas."}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href={operationPageHref(1, "sem-numero")} className="rounded-lg border border-gold/30 px-4 py-2.5 text-sm font-semibold text-gold hover:bg-gold/10">Ver todos sem número ({fmt(coverage.unnumbered)})</Link>
        {coverage.months.some(m => m.year === 2026 && m.monthIndex === 6 && m.unnumbered > 0) && <Link href={operationPageHref(1, "sem-numero:Julho/2026")} className="rounded-lg border border-line/20 px-4 py-2.5 text-sm text-paper">Prioridade: Julho/2026</Link>}
      </div>
      {coverage.archiveReview && <EliteArchiveReview review={coverage.archiveReview} />}
      {coverage.missingRanges.length > 0 && (
        <details className="rounded-lg border border-line/20 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-paper">Números faltantes ({fmt(coverage.missingNumbers)})</summary>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-paper/75">
            {coverage.missingRanges.map(({ from, to }) => (
              <span key={from} className="rounded border border-line/20 px-2 py-1 tabular-nums">
                #{fmt(from)}{from === to ? "" : " a #" + fmt(to)}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-paper/55">Confira as mensagens originais do WhatsApp antes de vincular cada número. Não crie um segundo registro de uma posição que já está cadastrada.</p>
        </details>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {(Object.entries(COVERAGE_LABELS) as [CoverageStatus, string][]).map(([key, label]) =>
          <button type="button" key={key} onClick={() => { setFilter(key); setYear("all"); }}
            aria-pressed={filter === key}
            className={"min-h-[68px] rounded-lg border p-2.5 text-left transition hover:opacity-80 " + tone[key] + (filter === key ? " ring-2 ring-current" : "")}>
            <span className="block text-xl font-bold tabular-nums">{count(key)}</span>
            <span className="block text-xs">{label}</span>
          </button>)}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-paper/60">Ano
          <select value={year} onChange={e => setYear(e.target.value)} className="admin-control mt-1 block min-h-11 rounded border border-line/20 px-3 text-sm">
            <option value="all">Todos</option>{years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <label className="text-xs text-paper/60">Situação
          <select value={filter} onChange={e => setFilter(e.target.value as Filter)} className="admin-control mt-1 block min-h-11 rounded border border-line/20 px-3 text-sm">
            {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => { setYear("all"); setFilter("pending"); }} className="min-h-11 rounded border border-line/20 px-3 text-sm text-paper/75">Limpar filtros</button>
        <span className="ml-auto pb-2 text-xs text-paper/55">{visible.length} meses</span>
      </div>
      <div className="max-h-[520px] overflow-auto rounded-lg border border-line/15">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line/15 text-xs text-paper/55">
            <tr>{["Mês", "Consolidado", "Cadastrados", "Públicos", "Sem nº", "Situação", "Ações"].map(t => <th key={t} scope="col" className="p-3 text-left font-semibold">{t}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map(m => <tr key={m.key} className="border-b border-line/10 last:border-b-0 hover:bg-paper/5">
              <td className="p-3 font-semibold text-paper">{m.label}{m.current && <span className="mt-1 block text-xs font-normal text-paper/50">Mês em andamento</span>}</td>
              <td className="p-3 tabular-nums">{m.consolidated == null ? "N/D" : fmt(m.consolidated)}</td>
              <td className="p-3 tabular-nums">{fmt(m.total)}</td>
              <td className="p-3 tabular-nums">{fmt(m.published)}</td>
              <td className="p-3 tabular-nums">{fmt(m.unnumbered)}</td>
              <td className="p-3"><span className={"inline-block rounded border px-2 py-1 text-xs " + tone[m.status]}>{COVERAGE_LABELS[m.status]}</span>
                {m.status === "partial" && m.consolidated != null && <small className="mt-1 block text-paper/55">{fmt(m.consolidated - m.total)} detalhes abaixo do total</small>}
                {m.total > m.published && <small className="mt-1 block text-paper/55">{fmt(m.total - m.published)} privados</small>}
                {m.unnumbered > 0 && m.status !== "unnumbered" && <small className="mt-1 block text-paper/55">{fmt(m.unnumbered)} aguardam número</small>}
              </td>
              <td className="p-3"><div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onRegister(m.label)} className="rounded border border-gold/40 px-3 py-2 text-xs font-bold text-gold hover:bg-gold/10">Cadastrar</button>
                {m.unnumbered > 0 && <Link href={operationPageHref(1, "sem-numero:" + m.label)} className="rounded border border-gold/30 px-3 py-2 text-xs font-semibold text-gold">Sem nº ({fmt(m.unnumbered)})</Link>}
                {m.total > 0 && <Link href={operationPageHref(1, m.label)} className="rounded border border-line/20 px-3 py-2 text-xs text-paper/75">Ver sinais</Link>}
              </div></td>
            </tr>)}
            {!visible.length && <tr><td colSpan={7} className="p-5 text-center text-paper/55">Nenhum mês neste filtro.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-relaxed text-paper/55">
        Contagens iguais não comprovam a integridade de um mês. A diferença entre registros públicos e consolidados sinaliza divergência; registros privados e sem número têm classificação própria. O mês atual vazio não é uma lacuna histórica. N/D = sem consolidado confiável. Cadastre com o número original e revise antes de tornar público.
      </p>
    </section>
  );
}
