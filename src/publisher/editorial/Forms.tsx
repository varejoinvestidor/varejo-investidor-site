"use client";
import {useFormState,useFormStatus} from "react-dom";
import {useState} from "react";
import {recordEditorialReceipt,saveEditorialArticle,configureEditorialAgent,inviteEditorialIdentity,importVideoChecklist,recordVideoChecklistReceipt,confirmVideoChecklistReceipt,assignVideoChecklistAccount,recordVideoProduction,recordVideoHold} from "./actions";
import {hasActiveVideoHold,type VideoChecklistItem} from "./videoChecklistModel";
import {VideoHoldFields,VideoHoldNotice} from "./VideoHoldFields";

const css="w-full rounded border border-line/20 bg-ink px-3 py-2 text-sm text-paper";
function Submit({label}:{label:string}){const {pending}=useFormStatus();return <button type="submit" disabled={pending} className="rounded bg-gold px-4 py-2 text-sm font-bold text-ink disabled:opacity-50">{pending?"Salvando…":label}</button>}
function Result({state}:{state:{message:string;id?:string;ok:boolean}|null}){return state?<p role="status" className="break-words text-sm text-paper">{state.message}{state.id?<code className="block break-all">{state.id}</code>:null}</p>:null}
function Op(){const [key]=useState(()=>crypto.randomUUID());return <input type="hidden" name="operation" value={key}/>}
export function ReceiptForm({identity,expected}:{identity:string;expected:string}){
 const [state,action]=useFormState(recordEditorialReceipt,null);
 return <form action={action} className="mt-3 grid gap-2"><Op/><input type="hidden" name="identity" value={identity}/><input type="hidden" name="expected" value={expected}/>
 <label>ID da publicação (opcional se link válido)<input name="receipt" maxLength={120} className={css}/></label>
 <label>Link direto do post (opcional se ID válido)<input name="permalink" type="url" maxLength={300} className={css}/></label>
 <p className="text-xs text-paper/60">Confira conta e publicação real antes de registrar. Não reenvie tentativas incertas.</p>
 <Submit label="Registrar recibo"/><Result state={state}/></form>
}
type Article={id:string;title:string;slug:string;language:string;status:string;updated_at:string;subtitle:string;excerpt:string;content:{content?:{content?:{text?:string}[]}[]}};
export function ArticleForm({locales,article}:{locales:string[];article?:Article}){
 const [state,action]=useFormState(saveEditorialArticle,null);
 return <form action={action} className="grid gap-3"><Op/>
 {article?<><input type="hidden" name="id" value={article.id}/><input type="hidden" name="expected" value={article.updated_at}/></>:null}
 <label>Idioma<select name="locale" className={css} defaultValue={article?.language}>{(article?[article.language]:locales).map(locale=><option key={locale}>{locale}</option>)}</select></label>
 <label>Título<input name="title" required maxLength={200} defaultValue={article?.title} className={css}/></label>
 <label>Slug técnico<input name="slug" required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={article?.slug} className={css}/></label>
 <label>Subtítulo<input name="subtitle" maxLength={800} defaultValue={article?.subtitle} className={css}/></label>
 <label>Resumo<textarea name="excerpt" maxLength={2000} defaultValue={article?.excerpt} className={css}/></label>
 <label>Texto (parágrafos, sem HTML)<textarea name="body" required maxLength={120000} rows={10} defaultValue={article?.content?.content?.map(p=>p.content?.map(t=>t.text??"").join("")).join("\n\n")} className={css}/></label>
 <label><input name="review" value="yes" type="checkbox"/> Enviar à revisão da direção</label>
 <Submit label="Salvar artigo"/><Result state={state}/></form>
}
export function AgentGrantForm({agent}:{agent?:{user_id:string;label:string;enabled:boolean;scopes:unknown[]}}){
 const [state,action]=useFormState(configureEditorialAgent,null);
 return <form action={action} className="grid gap-3"><Op/>
 <label>UUID Auth dedicado<input name="userId" required defaultValue={agent?.user_id} readOnly={!!agent} className={css}/></label>
 <label>Nome operacional<input name="label" required maxLength={80} defaultValue={agent?.label} className={css}/></label>
 <label>Escopos exatos (rede, conta, idioma e operação)<textarea name="scopes" required rows={6} defaultValue={JSON.stringify(agent?.scopes??[],null,2)} className={css}/></label>
 <label><input name="enabled" value="yes" type="checkbox" defaultChecked={agent?.enabled}/> Aprovar e habilitar</label>
 <label>Senha da direção<input name="adminPassword" required type="password" autoComplete="current-password" className={css}/></label>
 <Submit label="Salvar aprovação"/><Result state={state}/></form>
}
export function AgentInviteForm(){
 const [state,action]=useFormState(inviteEditorialIdentity,null);
 return <form action={action} className="grid gap-3"><label>E-mail exclusivo do agente<input name="email" required type="email" className={css}/></label>
 <label>Senha da direção<input name="adminPassword" required type="password" autoComplete="current-password" className={css}/></label><Submit label="Enviar convite sem acesso"/><Result state={state}/></form>
}

export function VideoChecklistImport(){
 const [state,action]=useFormState(importVideoChecklist,null);
 return <form action={action} className="grid gap-2"><Op/><label>Manifesto VI-video-inventory-v1<textarea name="manifest" rows={6} required className={css}/></label><Submit label="Importar checklist"/><Result state={state}/></form>
}
export function VideoChecklistReceipt({edition,network,expected}:{edition:string;network:string;expected:string}){
 const [state,action]=useFormState(recordVideoChecklistReceipt,null);
 return <form action={action} className="grid gap-2"><Op/><input type="hidden" name="edition" value={edition}/><input type="hidden" name="network" value={network}/><input type="hidden" name="expected" value={expected}/><label>ID do post<input name="receipt" className={css}/></label><label>Link direto<input name="permalink" className={css}/></label><label><input type="checkbox" name="exactVersion" value="yes" required/> Conferi que o recibo pertence a esta versão exata, sem reenviar.</label><Submit label="Registrar recibo sem reenviar"/><Result state={state}/></form>
}
export function VideoChecklistConfirm({edition,network,expected}:{edition:string;network:string;expected:string}){
 const [state,action]=useFormState(confirmVideoChecklistReceipt,null);
 return <form action={action} className="grid gap-2"><Op/><input type="hidden" name="edition" value={edition}/><input type="hidden" name="network" value={network}/><input type="hidden" name="expected" value={expected}/><label><input type="checkbox" name="nativeVerified" value="yes" required/> Conferi a publicação no destino, na conta correta, e o recibo corresponde a esta versão.</label><Submit label="Confirmar observação independente"/><Result state={state}/></form>
}
export function VideoChecklistAssign({edition,network,expected}:{edition:string;network:string;expected:string}){
 const [state,action]=useFormState(assignVideoChecklistAccount,null);
 return <form action={action} className="grid gap-2"><Op/><input type="hidden" name="edition" value={edition}/><input type="hidden" name="network" value={network}/><input type="hidden" name="expected" value={expected}/><label>Conta oficial verificada<input name="account" required className={css}/></label><label><input type="checkbox" name="nativeVerified" value="yes" required/> Conferi a identidade oficial desta conta. Sem envio ou concessão de acesso.</label><Submit label="Atribuir conta desconhecida"/><Result state={state}/></form>
}
export function VideoProductionForm({edition,version,state,sha}:{edition:string;version:string;state:string;sha:string|null}){
 const [result,action]=useFormState(recordVideoProduction,null);
 return <details><summary>Registrar versão pronta (somente após QA)</summary><form action={action} className="grid gap-2"><Op/><input type="hidden" name="edition" value={edition}/><input type="hidden" name="expectedVersion" value={version}/><input type="hidden" name="expectedState" value={state}/><input type="hidden" name="expectedSha" value={sha??""}/><p className="text-xs text-paper/60">A versão será identificada pelo SHA-256. Esta etapa não envia nem modifica os destinos.</p><label>SHA-256 real do MP4<input name="sha" required minLength={64} maxLength={64} pattern="[0-9a-f]{64}" className={css}/></label><label><input type="checkbox" name="qaVerified" value="yes" required/> QA e arquivo final conferidos; não há publicação anterior ou tentativa a conciliar.</label><Submit label="Registrar versão pronta"/><Result state={result}/></form></details>
}

export function VideoHoldForm({edition,importEnabled}:{edition:VideoChecklistItem;importEnabled:boolean}){
 const [result,action]=useFormState(recordVideoHold,null);
 const release=hasActiveVideoHold(edition);
 return <div className="space-y-3">
 {release?<VideoHoldNotice edition={edition} releaseEnabled={importEnabled}/>:<p className="text-sm font-semibold">Suspender esta versão da distribuição central</p>}
 {(!release||importEnabled)?<form action={action} className="grid gap-3"><Op/><VideoHoldFields edition={edition} release={release}/><Submit label={release?"Liberar versão verificada":"Suspender versão"}/><Result state={result}/></form>:null}
 </div>;
}
