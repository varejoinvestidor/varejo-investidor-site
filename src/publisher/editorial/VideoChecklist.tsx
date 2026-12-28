"use client";
import React from "react";
import {MuseReconciliationPreview} from "./MuseReconciliationPreview";
import {VideoChecklistImport,VideoChecklistReceipt,VideoChecklistConfirm,VideoChecklistAssign,VideoProductionForm,VideoHoldForm} from "./Forms";
import {VideoChecklistMatrix,type VideoChecklistProps} from "./VideoChecklistMatrix";
import {NETWORK_LABELS,statusView,type VideoChecklistItem} from "./videoChecklistModel";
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

export function VideoChecklist(props:VideoChecklistProps){
 const {admin,importEnabled=false}=props;
 return <div className="min-w-0 space-y-4"><VideoChecklistMatrix {...props} renderDestination={p=><DestinationDetail key={p.edition_key+":"+p.network} p={p} admin={admin} importEnabled={importEnabled}/>} renderProduction={p=><VideoProductionForm key={p.edition_key+p.version} edition={p.edition_key} version={p.version} state={p.production_state} sha={p.media_sha256}/>} renderHold={p=><VideoHoldForm key={p.edition_key+":"+p.version+":"+p.production_state+":"+(p.hold?.hold_id??"")} edition={p} importEnabled={importEnabled}/>} renderImport={()=><VideoChecklistImport/>}/>{admin?<MuseReconciliationPreview items={props.items} partial={props.partial}/>:null}</div>;
}
