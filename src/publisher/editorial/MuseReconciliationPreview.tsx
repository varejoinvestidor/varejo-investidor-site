"use client";
import React,{useMemo,useRef,useState} from "react";
import {compareMuseLedger,MUSE_DISPOSITIONS,MUSE_LIMIT_BYTES,parseMuseLedger,type MuseLedger,type MuseDisposition} from "./museReconciliationModel";
import {statusView,topicTitle,type VideoChecklistItem} from "./videoChecklistModel";
const field="min-h-10 rounded-md border border-line/30 admin-control px-3 text-sm text-paper";
const PAGE_SIZE=24;
type Filter= "all"|"block"|"review"|"preserve"|MuseDisposition;
export function MuseReconciliationPreview({items,partial=false}:{items:VideoChecklistItem[]|null;partial?:boolean}){
 const [ledger,setLedger]=useState<MuseLedger|null>(null),[fileName,setFileName]=useState(""),[error,setError]=useState(""),[loading,setLoading]=useState(false);
 const [filter,setFilter]=useState<Filter>("all"),[network,setNetwork]=useState(""),[query,setQuery]=useState(""),[page,setPage]=useState(0);
 const selection=useRef(0);
 const result=useMemo(()=>ledger?compareMuseLedger(ledger,items,partial):null,[ledger,items,partial]);
 async function readFile(file:File|undefined){
  const ref=++selection.current;setLedger(null);setFileName("");setError("");setFilter("all");setNetwork("");setQuery("");setPage(0);
  if(!file){setLoading(false);return;}
  if(file.size>MUSE_LIMIT_BYTES){setError("Arquivo acima do limite de 2 MB.");setLoading(false);return;}
  setLoading(true);
  try{const parsed=parseMuseLedger(await file.text());if(ref!==selection.current)return;setLedger(parsed);setFileName(file.name);}
  catch(e){if(ref===selection.current)setError(e instanceof Error?e.message:"Não foi possível ler o arquivo.");}
  finally{if(ref===selection.current)setLoading(false);}
 }
 const visible=useMemo(()=>result?.comparisons.filter(({source,disposition})=>(filter==="all"||disposition===filter||MUSE_DISPOSITIONS[disposition].group===filter)&&(!network||source.network===network)&&(!query.trim()||[source.edition_key,source.topic,source.locale].join(" ").toLowerCase().includes(query.trim().toLowerCase())))??[],[result,filter,network,query]);
 const pages=Math.max(1,Math.ceil(visible.length/PAGE_SIZE)),pageIndex=Math.min(page,pages-1);
 return <details className="min-w-0 rounded-lg border border-line/20 p-3">
  <summary className="cursor-pointer text-sm font-semibold">Conciliação Muse: Facebook e YouTube</summary>
  <div className="mt-3 space-y-4">
   <p className="text-sm text-paper/75">Selecione o JSON de conciliação. A comparação ocorre neste navegador, sem upload, alterações de status ou publicação. Relatos e recibos documentais exigem conferência no destino.</p>
   <label className="block text-sm font-medium">Arquivo de conciliação (.json)<input type="file" accept=".json,application/json" className="block w-full max-w-full py-2 text-sm" onChange={e=>{void readFile(e.target.files?.[0]);}}/></label>
   {loading?<p role="status">Lendo arquivo…</p>:null}
   {error?<p role="alert" className="break-words text-sm text-fall">{error}</p>:null}
   {ledger&&!result?<p role="alert" className="text-sm text-fall">Comparação indisponível: inventário incompleto ou inconsistente. Atualize a Central antes de conciliar.</p>:null}
   {result?<div className="space-y-3">
    <p role="status" className="break-all text-xs text-paper/65">{fileName}: {result.comparisons.length} combinações, {result.ready} prontas segundo o arquivo.</p>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Resumo da conciliação">
     <button type="button" aria-pressed={filter==="block"} onClick={()=>{setFilter(filter==="block"?"all":"block");setPage(0)}} className="rounded-md border border-fall/30 p-3 text-left"><span className="block text-xl font-semibold text-fall">{result.counts.block}</span>Bloqueadas</button>
     <button type="button" aria-pressed={filter==="review"} onClick={()=>{setFilter(filter==="review"?"all":"review");setPage(0)}} className="rounded-md border border-line/20 p-3 text-left"><span className="block text-xl font-semibold">{result.counts.review}</span>A conferir</button>
     <button type="button" aria-pressed={filter==="preserve"} onClick={()=>{setFilter(filter==="preserve"?"all":"preserve");setPage(0)}} className="rounded-md border border-line/20 p-3 text-left"><span className="block text-xl font-semibold">{result.counts.preserve}</span>Preservar registro</button>
    </div>
    <div className="flex flex-wrap items-center gap-2">
     <label className="sr-only" htmlFor="muse-query">Buscar edição</label><input id="muse-query" placeholder="Buscar edição ou idioma" className={field+" min-w-0 flex-1"} value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
     <label className="sr-only" htmlFor="muse-network">Rede Muse</label><select id="muse-network" className={field} value={network} onChange={e=>{setNetwork(e.target.value);setPage(0)}}><option value="">Todas as redes</option><option value="facebook">Facebook</option><option value="youtube">YouTube</option></select>
     <label className="sr-only" htmlFor="muse-filter">Situação da conciliação</label><select id="muse-filter" className={field+" max-w-full"} value={filter} onChange={e=>{setFilter(e.target.value as Filter);setPage(0)}}><option value="all">Todas as situações</option><option value="block">Bloqueadas</option><option value="review">A conferir</option><option value="preserve">Preservar registro</option>{Object.entries(MUSE_DISPOSITIONS).filter(([k])=>result.dispositions[k as MuseDisposition]).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
    </div>
    <p className="text-xs text-paper/70">{visible.length} de {result.comparisons.length} combinações. Nenhum reenvio autorizado.</p>
    <ul aria-label="Resultados Muse" className="divide-y divide-line/20 rounded-md border border-line/20">
     {visible.slice(pageIndex*PAGE_SIZE,(pageIndex+1)*PAGE_SIZE).map(({source,current,disposition})=>{
      const rule=MUSE_DISPOSITIONS[disposition];
      return <li key={source.edition_key+":"+source.network} className="min-w-0 p-3 text-sm">
       <div className="grid min-w-0 gap-2 sm:grid-cols-[1fr_1fr_1fr]">
        <div className="min-w-0"><p className="break-words font-semibold">{topicTitle(source.topic)} · {source.locale.toUpperCase()}</p><p className="break-all text-xs text-paper/65">{source.edition_key}</p></div>
        <div><p>{source.network==="facebook"?"Facebook":"YouTube"}</p><p className="text-xs text-paper/70">Arquivo: {statusView(source.evidence_state).label} · Central: {current?statusView(current.evidence_state).label:"N/D"}</p></div>
        <p className={rule.group==="block"?"font-medium text-fall":"font-medium text-paper"}>{rule.label}</p>
       </div>
       <details className="mt-1 text-xs text-paper/70"><summary className="cursor-pointer underline">Dados da comparação</summary><dl className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2"><div><dt>Conta indicada no arquivo</dt><dd className="break-all">{source.operator_account_id??source.account_key??"N/D"}</dd></div><div><dt>Conta na Central</dt><dd className="break-all">{current?.account_key??"N/D"}</dd></div><div><dt>SHA-256 do arquivo</dt><dd className="break-all">{source.media_sha256??"N/D"}</dd></div><div><dt>SHA-256 na Central</dt><dd className="break-all">{current?.media_sha256??"N/D"}</dd></div><div><dt>Recibo no arquivo</dt><dd className="break-all">{source.receipt_id??"N/D"}</dd></div><div><dt>Recibo na Central</dt><dd className="break-all">{current?.receipt_id??"N/D"}</dd></div></dl></details>
      </li>;
     })}
     {!visible.length?<li className="p-3 text-sm">Nenhuma combinação para os filtros.</li>:null}
    </ul>
    {pages>1?<nav aria-label="Páginas da conciliação" className="flex flex-wrap items-center justify-between gap-2 text-sm"><button type="button" className={field} disabled={pageIndex===0} onClick={()=>setPage(pageIndex-1)}>Anterior</button><span>Página {pageIndex+1} de {pages}</span><button type="button" className={field} disabled={pageIndex+1===pages} onClick={()=>setPage(pageIndex+1)}>Próxima</button></nav>:null}
   </div>:null}
  </div>
 </details>;
}
