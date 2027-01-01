"use client";
import Link from "next/link";
import { useState } from "react";
import { operationPageHref } from "./operationPaging";
import type { HistoricalReview, ReviewReason, ReviewState } from "./historicalReview";

const reasons: Record<ReviewReason, string> = {
  contradiction: "Desfecho contraditório",
  missing: "Desfecho não informado",
  cancelled: "Cancelado na fonte",
};
const states: Record<ReviewState, string> = {
  matched: "Registro localizado",
  changed: "Resultado diferente da fonte",
  ambiguous: "Vínculo ambíguo",
  "not-found": "Sem correspondência",
};
const fmt = (n: number) => n.toLocaleString("pt-BR", {maximumFractionDigits: 2});
export function EliteArchiveReview({review}: {review: HistoricalReview}) {
  const [reason, setReason] = useState<"all" | ReviewReason>("all");
  const [state, setState] = useState<"all" | ReviewState>("all");
  if (review.error) return <p role="status" className="rounded-lg border border-fall/30 p-4 text-sm text-fall">Fila de conciliação indisponível. Recarregue; não é possível confirmar os vínculos nesta consulta.</p>;
  const visible = review.cases.filter(c => (reason === "all" || reason === c.source.reason) && (state === "all" || state === c.state));
  return <details className="rounded-xl border border-line/20 p-4">
    <summary className="cursor-pointer font-semibold text-paper">Fila de conferência histórica ({review.cases.length})</summary>
    <p className="mt-3 text-sm text-paper/65">Casos excluídos da projeção histórica na auditoria de 01/01/2027. Os vínculos são consultados no banco sempre que a página abre. Localizar o cadastro não confirma o desfecho. Confira o sinal original e o fechamento antes de editar; esta fila não altera a base nem certifica resultados.</p>
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {(Object.entries(reasons) as [ReviewReason,string][]).map(([key,label]) => <button type="button" key={key} aria-pressed={reason===key} onClick={()=>setReason(reason===key?"all":key)} className={"rounded-lg border border-line/20 p-3 text-left text-paper hover:border-gold/40 "+(reason===key?"ring-2 ring-gold":"")}>
        <span className="block text-xl font-bold tabular-nums">{review.cases.filter(c=>c.source.reason===key).length}</span>
        <span className="text-xs text-paper/65">{label}</span>
      </button>)}
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <label className="text-xs text-paper/60">Correspondência
        <select className="admin-control mt-1 block min-h-11 rounded border border-line/20 px-3 text-sm" value={state} onChange={e=>setState(e.target.value as typeof state)}>
          <option value="all">Todas</option>{Object.entries(states).map(([value,label])=><option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <button type="button" className="min-h-11 rounded border border-line/20 px-3 text-sm" onClick={()=>{setReason("all");setState("all");}}>Limpar filtros</button>
      <span className="text-xs text-paper/55">{visible.length} de {review.cases.length} casos</span>
    </div>
    <div className="mt-3 max-h-[460px] overflow-auto rounded-lg border border-line/15">
      <table className="w-full min-w-[750px] text-sm">
        <thead className="border-b border-line/15 text-xs text-paper/55"><tr>{["Data / ativo","Fonte histórica","Motivo","Cadastro atual","Ação"].map(h=><th key={h} scope="col" className="p-3 text-left">{h}</th>)}</tr></thead>
        <tbody>
          {visible.map(({source:s,state:match,operation:o})=><tr key={s.source+":"+s.local} className="border-b border-line/10 last:border-b-0">
            <td className="p-3 font-medium text-paper">{s.date.split("-").reverse().join("/")} · {s.asset}<small className="block font-normal text-paper/55">{s.direction} · {s.month}</small></td>
            <td className="p-3 tabular-nums">{fmt(s.pips)} pips<small className="block text-paper/55">{s.outcome||"Sem desfecho"} · {s.status}</small></td>
            <td className="p-3 text-xs text-gold">{reasons[s.reason]}</td>
            <td className="p-3"><span className="text-xs">{states[match]}</span>{o&&<small className="block text-paper/60">{o.signal_number?("#"+o.signal_number):"Sem nº"} · {fmt(o.result_pips)} (valor no banco) · {o.status==="closed"?"Fechado":"Em andamento"}</small>}</td>
            <td className="p-3">{o&&match==="matched"?<Link href={operationPageHref(1,"id:"+o.id)} className="inline-block rounded border border-gold/30 px-3 py-2 text-xs font-semibold text-gold hover:bg-gold/10">Abrir registro</Link>:<Link href={operationPageHref(1,s.month)} className="inline-block rounded border border-line/20 px-3 py-2 text-xs">Conferir mês</Link>}</td>
          </tr>)}
          {!visible.length&&<tr><td colSpan={5} className="p-5 text-center text-paper/55">Nenhum caso neste filtro.</td></tr>}
        </tbody>
      </table>
    </div>
  </details>;
}
