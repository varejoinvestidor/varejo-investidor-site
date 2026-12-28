"use client";
import React,{Fragment,useMemo,useState} from "react";
import {VideoChecklistImport,VideoChecklistReceipt,VideoChecklistConfirm,VideoChecklistAssign,VideoProductionForm} from "./Forms";
import {groupVideoEditions,NETWORK_LABELS,requiresAttention,statusView,topicTitle,type VideoChecklistItem,type VideoChecklistSummary} from "./videoChecklistModel";
const langs=new Intl.DisplayNames(["pt-BR"],{type:"language"});
const localeLabel=(locale:string)=>{try{return langs.of(locale)??locale.toUpperCase()}catch{return locale.toUpperCase()}};
const production:Record<string,string>={ready:"Pronto",review:"Em revisão",held:"Retido"};
const field="min-h-10 rounded-md border border-line/30 admin-control px-3 text-sm text-paper";
const dt=(v:string|null)=>v?new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(new Date(v)):"N/D";
function DestinationDetail({p,admin,importEnabled}:{p:VideoChecklistItem;admin:boolean;importEnabled:boolean}){
 const state=statusView(p.evidence_state);
 return <div className="space-y-3 text-sm">
 <div className="flex flex-wrap items-center gap-3"><strong>{NETWORK_LABELS.find(([k])=>k===p.network)?.[1]??p.network}</strong><span className={state.tone}>{state.symbol} {state.label}</span></div>
 <dl className="grid gap-2 text-xs sm:grid-cols-3"><div><dt className="text-paper/60">Conta</dt><dd>{p.account_key??"Não atribuída"}</dd></div><div><dt className="text-paper/60">Observado (BRT)</dt><dd>{dt(p.observed_at)}</dd></div><div><dt className="text-paper/60">Versão do comprovante</dt><dd>{p.version_match==="exact"?"Exata":p.version_match==="historical_unverified"?"Histórica, não conciliada":"N/D"}</dd></div></dl>
 {p.receipt_id?<p className="break-all text-xs">ID: {p.receipt_id}</p>:null}
 {p.permalink?<p className="break-all"><a href={p.permalink} target="_blank" rel="noopener noreferrer" className="underline">Abrir publicação registrada ↗</a></p>:null}
 {(!admin||importEnabled)&&p.account_key&&p.production_state==="ready"&&p.version_match!=="historical_unverified"&&["pending","reported","draft","scheduled","nd"].includes(p.evidence_state)?<VideoChecklistReceipt key={p.updated_at} edition={p.edition_key} network={p.network} expected={p.updated_at}/>:null}
 {admin&&importEnabled&&p.evidence_state==="receipt_recorded"?<VideoChecklistConfirm key={p.updated_at} edition={p.edition_key} network={p.network} expected={p.updated_at}/>:null}
 {admin&&importEnabled&&!p.account_key&&["nd","reported","pending","draft","uncertain","failed"].includes(p.evidence_state)?<VideoChecklistAssign key={p.updated_at} edition={p.edition_key} network={p.network} expected={p.updated_at}/>:null}
 {p.evidence_state==="uncertain"?<p className="text-fall">Concilie no destino. Não reenviar.</p>:null}
 </div>
}
export function VideoChecklist({items,admin,importEnabled=false,summary,partial=false}:{items:VideoChecklistItem[]|null;admin:boolean;importEnabled?:boolean;summary?:VideoChecklistSummary;partial?:boolean}){
 const [search,setSearch]=useState(""),[locale,setLocale]=useState(""),[onlyPending,setOnlyPending]=useState(false);
 const [selection,setSelection]=useState<{edition:string;network:string}|null>(null);
 const groups=useMemo(()=>groupVideoEditions(items??[]),[items]);
 const locales=useMemo(()=>[...new Set(groups.map(x=>x.edition.locale))].sort((a,b)=>localeLabel(a).localeCompare(localeLabel(b),"pt-BR")),[groups]);
 const normalizedSearch=search.trim().toLocaleLowerCase("pt-BR");
 const visible=groups.filter(({edition,destinations})=>(!locale||edition.locale===locale)&&(!normalizedSearch||[topicTitle(edition.topic_key),edition.locale,localeLabel(edition.locale)].join(" ").toLocaleLowerCase("pt-BR").includes(normalizedSearch))&&(!onlyPending||Object.values(destinations).some(requiresAttention)||edition.production_state!=="ready"));
 const confirmed=(items??[]).filter(i=>i.evidence_state==="confirmed").length;
 const pending=(items??[]).filter(requiresAttention).length;
 return <section className="min-w-0 space-y-4" aria-labelledby="video-checklist-title">
 <header><h2 id="video-checklist-title" className="text-xl font-bold">Checklist de vídeos e redes</h2><p className="mt-1 text-sm text-paper/70">Uma linha por vídeo e idioma. Clique em um status para ver ou registrar o comprovante.</p></header>
 <div className="flex flex-wrap gap-x-5 gap-y-2 border-y border-line/20 py-3 text-sm" aria-label="Resumo do checklist">
 <span><strong className="text-xl tabular-nums">{summary?.total??"N/D"}</strong> vídeos</span><span><strong className="text-xl tabular-nums">{summary?.ready??"N/D"}</strong> prontos</span><span><strong className="text-xl tabular-nums">{summary?summary.review+summary.held:"N/D"}</strong> em revisão/retidos</span><span><strong className="text-xl tabular-nums text-rise">{items!==null&&!partial?confirmed:"N/D"}</strong> publicações confirmadas</span><span><strong className="text-xl tabular-nums">{items!==null&&!partial?pending:"N/D"}</strong> a conferir</span>
 </div>
 {items===null?<p role="status" className="rounded-lg border border-line/20 p-4">Inventário indisponível (N/D). Nenhuma publicação pode ser presumida.</p>:<>
 {partial?<p role="status" className="text-sm text-fall">Cobertura parcial. A lista pode estar incompleta; atualize antes de concluir a conferência.</p>:null}
 <div className="flex flex-wrap items-center gap-3"><label className="sr-only" htmlFor="video-query">Buscar vídeo</label><input id="video-query" className={field+" min-w-0 flex-1"} placeholder="Buscar vídeo ou idioma" value={search} onChange={e=>setSearch(e.target.value)}/><label className="sr-only" htmlFor="video-locale">Idioma</label><select id="video-locale" className={field} value={locale} onChange={e=>setLocale(e.target.value)}><option value="">Todos os idiomas</option>{locales.map(l=><option key={l} value={l}>{localeLabel(l)}</option>)}</select><label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={onlyPending} onChange={e=>setOnlyPending(e.target.checked)}/> Só pendências</label><span className="text-xs text-paper/65">{visible.length} de {groups.length} vídeos</span></div>
 <p className="text-xs leading-relaxed text-paper/65">✓ Publicado = comprovado no destino. ◉ Informado/recibo = ainda não confirmado. ○ Pendente/rascunho. ◷ Agendado. ? N/D ou conciliação. · Não previsto.</p>
 {visible.length===0?<p className="rounded-lg border border-line/20 p-4 text-sm">{groups.length?"Nenhum vídeo corresponde aos filtros.":"Nenhum vídeo cadastrado ainda. A lista será preenchida pelo inventário validado."}</p>:<div className="min-w-0 overflow-x-auto rounded-lg border border-line/20" role="region" aria-label="Matriz de publicações por vídeo e rede" tabIndex={0}>
 <table className="block w-full table-auto border-collapse text-xs md:table md:min-w-[1050px]">
 <thead className="hidden bg-paper/[0.04] md:table-header-group"><tr><th scope="col" className="min-w-[180px] px-3 py-3 text-left">Vídeo / idioma</th><th scope="col" className="px-2 py-3 text-left">Edição</th>{NETWORK_LABELS.map(([network,label])=><th key={network} scope="col" className="px-2 py-3 text-center">{label}</th>)}</tr></thead>
 <tbody className="block md:table-row-group">{visible.map(({edition,destinations})=>{
 const isSelected=selection?.edition===edition.edition_key;
 const selected=isSelected&&selection?destinations[selection.network]:undefined;
 return <Fragment key={edition.edition_key}><tr className="grid grid-cols-3 gap-2 border-b border-line/20 p-3 md:table-row md:p-0">
 <th scope="row" className="col-span-3 min-w-0 text-left text-sm md:px-3 md:py-3"><span className="block break-words font-semibold">{topicTitle(edition.topic_key)}</span><span className="block text-xs font-normal text-paper/65">{localeLabel(edition.locale)} · {edition.recorded_on.split("-").reverse().join("/")}</span></th>
 <td className="col-span-3 text-sm md:px-2 md:py-3"><span className={edition.production_state==="ready"?"text-rise font-medium":"text-paper font-medium"}>{production[edition.production_state]??"N/D"}</span>{admin&&importEnabled?<button type="button" aria-expanded={isSelected&&selection?.network==="production"} onClick={()=>setSelection(isSelected&&selection?.network==="production"?null:{edition:edition.edition_key,network:"production"})} className="block text-xs underline">Editar QA</button>:null}</td>
 {NETWORK_LABELS.map(([key,label])=>{const entry=destinations[key];const state=statusView(entry?.evidence_state??"nd");return <td key={key} className="min-w-0 rounded-md bg-paper/[0.03] p-2 text-center md:bg-transparent md:px-1 md:py-3"><span className="mb-1 block text-[11px] text-paper/65 md:hidden">{label}</span>{entry?<button type="button" aria-label={topicTitle(edition.topic_key)+" "+localeLabel(edition.locale)+" · "+label+" · "+state.label} aria-expanded={isSelected&&selection?.network===key} onClick={()=>setSelection(isSelected&&selection?.network===key?null:{edition:edition.edition_key,network:key})} className={"w-full rounded px-1 py-2 text-xs font-medium hover:bg-paper/10 focus-visible:outline focus-visible:outline-2 "+state.tone}><span aria-hidden="true">{state.symbol} </span>{state.label}</button>:<span className="block px-1 py-2 text-paper/60" title="Sem registro disponível neste escopo">? N/D</span>}</td>})}
 </tr>{isSelected?<tr className="block md:table-row"><td colSpan={11} className="block border-b border-line/20 p-4 md:table-cell"><div className="max-w-2xl space-y-3"><button type="button" className="text-xs underline" onClick={()=>setSelection(null)}>Fechar detalhes</button>{selected?<DestinationDetail key={selected.edition_key+":"+selected.network} p={selected} admin={admin} importEnabled={importEnabled}/>:selection?.network==="production"&&admin&&importEnabled?<VideoProductionForm key={edition.edition_key+edition.version} edition={edition.edition_key} version={edition.version} state={edition.production_state} sha={edition.media_sha256}/>:null}</div></td></tr>:null}</Fragment>
 })}</tbody></table></div>}
 </>}
 {admin&&importEnabled?<details className="rounded-lg border border-line/20 p-3"><summary className="cursor-pointer text-sm font-semibold">Importar manifesto validado</summary><div className="mt-3"><VideoChecklistImport/></div></details>:null}
 </section>
}
