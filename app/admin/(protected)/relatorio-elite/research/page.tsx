import Link from "next/link";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { loadResearchAdmin, RESEARCH_PATH, stagingWritesEnabled } from "../../../../../src/elite/research/adminData";
import { saveEliteVerifiedFact } from "../../../../../src/elite/research/adminActions";
import { MARKETS, UNITS, SOURCES, periodBounds, saoPauloToday, validDate, sameOperationVersion } from "../../../../../src/elite/research/periods.mjs";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = {title:"Elite Research | Conferência de resultados",robots:{index:false,follow:false}};
const marketLabel:Record<string,string>={forex:"Forex",index:"Índices",commodity:"Commodities",crypto:"Criptoativos",equity:"Ações",etf:"ETFs",other:"Outros"};
const unitLabel:Record<string,string>={pip:"Pips",index_point:"Pontos de índice",price_point:"Pontos de preço do instrumento",percent:"Variação percentual",money:"Valor monetário"};
const sourceLabel:Record<string,string>={broker_statement:"Extrato confirmado da corretora",official_signal_close:"Encerramento oficial do sinal",verified_manual:"Conferência documental manual"};
const statuses:Record<string,string>={saved:"Revisão registrada.",disabled:"Gravação desativada nesta implantação.",invalid:"Dados inválidos. Revise os campos.",changed:"A operação ou revisão foi alterada. Recarregue e confirme novamente.",failed:"Não foi possível salvar. Consulte o ambiente de homologação."};
const box="rounded-xl border border-line/20 bg-black/10 p-5 space-y-4";
const field="admin-control min-h-11 rounded-lg border border-line/30 px-3 py-2 w-full";
const button="inline-flex rounded-lg border border-line/30 px-4 py-2 text-sm font-semibold";
function value(s:string|number|null|undefined){return s==null?"—":typeof s==="string"?s.replace(".",","):String(s)}
export default async function ResearchPage({searchParams}:{searchParams?:{search?:string;operation?:string;kind?:string;anchor?:string;notice?:string}}){
  const profile=await requirePublisherManagerPage();
  const search=typeof searchParams?.search==="string"?searchParams.search:"";
  const operation=typeof searchParams?.operation==="string"?searchParams.operation:"";
  const kind=["day","week","month"].includes(searchParams?.kind??"")?searchParams!.kind!:"day";
  const anchor=validDate(searchParams?.anchor)?searchParams!.anchor!:saoPauloToday();
  const bounds=periodBounds(kind,anchor);
  const data=await loadResearchAdmin({search,operation,bounds});
  if(!data)redirect("/admin");
  const {selected,fact,draft}=data;
  const canWrite=data.schemaReady&&stagingWritesEnabled();
  const current=fact&&selected&&sameOperationVersion(fact.operation_version,selected.updated_at)&&fact.asset===selected.asset;
  const url=(id:string)=>RESEARCH_PATH+"?"+new URLSearchParams({search,operation:id,kind,anchor}).toString();
  const notice=typeof searchParams?.notice==="string"&&Object.prototype.hasOwnProperty.call(statuses,searchParams.notice)?statuses[searchParams.notice]:null;
  return <div className="space-y-6 text-paper">
    <header className="space-y-2">
      <Link href="/admin/relatorio-elite" className="text-xs text-paper/65">← Operações Elite</Link>
      {profile.role==="admin"&&<div><Link href="/admin/relatorio-elite/research/publicar" className={button}>Central de publicação</Link></div>}
      <h1 className="font-serif text-3xl md:text-4xl">Elite Research | Conferência de resultados</h1>
      <p className="max-w-3xl text-paper/70">Classifique um sinal encerrado, confirme a data e a unidade com evidência documental e revise a prévia por período. Esta camada não altera os pips históricos, não publica relatórios e não envia mensagens.</p>
    </header>
    <section className={box}><h2 className="text-lg font-semibold">Estado da homologação</h2>
      <p>{data.schemaReady?"Estrutura de conferência disponível.":"Estrutura de conferência ainda não instalada ou indisponível."} {canWrite?"Gravação habilitada apenas neste ambiente de prévia, sujeita à autorização do banco.":"Gravação desativada; dados oficiais preservados."}</p>
      {notice&&<p role="status" className="rounded border border-line/30 p-3">{notice}</p>}
      {data.error&&<p role="alert" className="text-fall">{data.error}</p>}
    </section>
    <div className="grid gap-4 xl:grid-cols-[1fr_1.35fr]">
      <section className={box}><h2 className="font-serif text-xl">Sinais encerrados</h2>
        <form method="get" className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="kind" value={kind}/><input type="hidden" name="anchor" value={anchor}/>
          <label className="flex-1 text-sm">Número do sinal ou símbolo exato<input name="search" defaultValue={search} placeholder="4525 ou EUR/USD" className={field}/></label>
          <button className={button} type="submit">Buscar</button>
        </form>
        <p className="text-xs text-paper/60">Até 100 registros mais recentes da consulta. A seleção não representa a cobertura total.</p>
        <div className="max-h-[530px] overflow-auto">
          {data.operations.length?data.operations.map(op=><Link key={op.id} href={url(op.id)} className={`block border-b border-line/15 p-3 ${selected?.id===op.id?"bg-white/10":""}`}><strong>{op.signal_number??"Sem número"} · {op.asset}</strong><div className="text-xs text-paper/60">{op.direction} · {op.report_month} · {op.show_public?"Público":"Reservado"}</div></Link>):<p>Sem registros nesta consulta.</p>}
        </div>
      </section>
      <section className={box}><h2 className="font-serif text-xl">Registro verificado</h2>
        {selected?<><p><strong>{selected.signal_number??"Sem número"} · {selected.asset}</strong> · {selected.direction}</p>
          {fact&&<p className="text-sm">{current?`Revisão ${fact.revision} conferida para a versão atual.`:"A operação foi editada desde a última conferência. A revisão está desatualizada e não entra no relatório."}</p>}
          <form action={saveEliteVerifiedFact} className="space-y-4">
            <input type="hidden" name="operation" value={selected.id}/><input type="hidden" name="version" value={selected.updated_at??""}/><input type="hidden" name="revision" value={fact?.revision??0}/>
            <div className="grid gap-3 md:grid-cols-2">
              <label>Mercado<select name="market" className={field} defaultValue={fact?.market??""} required><option value="">Selecione</option>{MARKETS.map(m=><option key={m} value={m}>{marketLabel[m]}</option>)}</select></label>
              <label>Bolsa ou mercado (obrigatório para ações e ETFs)<input name="venue" className={field} defaultValue={fact?.venue??""} maxLength={64}/></label>
              <label>Data real de fechamento (São Paulo)<input type="date" name="closed_on" className={field} defaultValue={fact?.closed_on??""} max={saoPauloToday()} required/></label>
              <label>Resultado com sinal<input name="value" inputMode="decimal" className={field} defaultValue={fact?.value??""} required placeholder="-12,5"/></label>
              <label>Unidade<select name="unit" className={field} defaultValue={fact?.unit??""} required><option value="">Selecione</option>{UNITS.map(u=><option key={u} value={u}>{unitLabel[u]}</option>)}</select></label>
              <label>Moeda ISO (apenas valor monetário)<input name="currency" className={field} defaultValue={fact?.currency??""} maxLength={3} placeholder="USD"/></label>
            </div>
            <label className="block">Fonte documental<select name="source_kind" className={field} defaultValue={fact?.source_kind??""} required><option value="">Selecione</option>{SOURCES.map(s=><option key={s} value={s}>{sourceLabel[s]}</option>)}</select></label>
            <label className="block">Referência da evidência (privada, sem senhas ou tokens)<input name="evidence_ref" className={field} defaultValue={fact?.evidence_ref??""} maxLength={200} required/></label>
            <label className="flex gap-2 items-start"><input name="confirm" type="checkbox" required/><span>Confirmei a data, unidade, resultado e fonte. Entendo que este registro não substitui o histórico publicado.</span></label>
            <button type="submit" disabled={!canWrite} className={button+" disabled:opacity-40"}>Gravar revisão em homologação</button>
          </form>
          {data.revisions.length>0&&<div className="border-t border-line/20 pt-3"><h3 className="font-semibold">Revisões registradas</h3><ul className="text-sm text-paper/70">{data.revisions.map(rev=><li key={rev.revision}>Revisão {rev.revision} · {rev.recorded_at}</li>)}</ul></div>}
        </>:<p>Selecione uma operação encerrada na lista. A data não é preenchida automaticamente.</p>}
      </section>
    </div>
    <section className={box}><h2 className="font-serif text-xl">Prévia de relatório por fechamento</h2>
      <form method="get" className="flex flex-wrap items-end gap-3">
        <input name="operation" type="hidden" value={selected?.id??""}/><input name="search" type="hidden" value={search}/>
        <label>Período<select name="kind" className={field} defaultValue={kind}><option value="day">Diário</option><option value="week">Semanal (segunda a domingo)</option><option value="month">Mensal</option></select></label>
        <label>Data de referência<input type="date" name="anchor" className={field} defaultValue={anchor} required/></label>
        <button className={button} type="submit">Consultar</button>
      </form>
      <p>{bounds.from} a {bounds.to} · Cobertura não certificada. Rascunho; não publicar como consolidado oficial.</p>
      {draft?<><div className="grid gap-3 sm:grid-cols-4">{[["Conferências elegíveis",draft.eligible],["Versões desatualizadas",draft.stale],["Reservadas excluídas",draft.privateRows],["Invalidas/duplicadas",draft.invalid+draft.duplicates]].map(([l,n])=><div key={l} className="rounded border border-line/20 p-3"><small>{l}</small><div className="font-serif text-2xl">{n}</div></div>)}</div>
        <div className="overflow-auto"><table className="w-full text-sm"><thead><tr>{["Mercado","Unidade / instrumento","Operações","Positivas","Negativas","Neutras","Soma","Mínimo","Máximo"].map(l=><th key={l} className="text-left p-2">{l}</th>)}</tr></thead><tbody>{draft.groups.map((g,i)=><tr key={i} className="border-t border-line/15">{[marketLabel[g.market],unitLabel[g.unit]+" "+[g.currency,g.instrument,g.venue].filter(Boolean).join(" · "),g.count,g.wins,g.losses,g.neutral,value(g.total),value(g.min),value(g.max)].map((v,j)=><td className="p-2" key={j}>{v}</td>)}</tr>)}</tbody></table></div>
        <p className="text-xs text-paper/60">Percentuais são exibidos por faixa, não somados; pontos ficam separados por instrumento; valores monetários por moeda. Ausência de conferência não significa zero operações.</p>
      </>:<p>Sem relatório validado disponível. Instale e teste a migração em banco isolado antes de registrar conferências.</p>}
    </section>
  </div>;
}
