'use client';
import {useState} from 'react';
import {ACCESS_LOCALES,ACCESS_PROVIDERS,ACCESS_STATES,STATE_LABELS,PROVIDER_LABELS,localeNames,reviewHint,type AccessRow} from '../../../../../src/partnership/elite-access/model';
import type {AccessListFilters,CollisionStatus} from '../../../../../src/partnership/elite-access/list';
import {saveEliteAccess} from './actions';
const control='admin-control mt-1 block min-w-0 w-full rounded border border-line/40 p-2 text-sm';

export function AccessForm({row,filters}:{row?:AccessRow;filters:AccessListFilters}){return <form action={saveEliteAccess} className="space-y-3">
 {row&&<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="updated_at" value={row.updated_at}/></>}
 <input type="hidden" name="return_locale" value={filters.locale??''}/><input type="hidden" name="return_provider" value={filters.provider??''}/><input type="hidden" name="return_bucket" value={filters.bucket??''}/><input type="hidden" name="return_page" value={filters.page}/>
 <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
  <label className="min-w-0">Final do telefone<input className={control} name="phone_last4" inputMode="numeric" pattern="[0-9]{4}" minLength={4} maxLength={4} autoComplete="off" required defaultValue={row?.phone_last4}/></label>
  <label className="min-w-0">Idioma do canal<select className={control} name="locale" required defaultValue={row?.locale??''}><option value="" disabled>Selecione</option>{ACCESS_LOCALES.map(v=><option value={v} key={v}>{localeNames[v]}</option>)}</select></label>
  <label className="min-w-0">Origem<select className={control} name="provider" required defaultValue={row?.provider??''}><option value="" disabled>Selecione</option>{ACCESS_PROVIDERS.map(v=><option value={v} key={v}>{PROVIDER_LABELS[v]}</option>)}</select></label>
  <label className="min-w-0">Vencimento<input className={control} name="expires_on" type="date" defaultValue={row?.expires_on??''}/></label>
 </div>
 <label>Situação da conferência<select className={control} name="review_state" defaultValue={row?.review_state??'conferir'}>{ACCESS_STATES.map(v=><option value={v} key={v}>{STATE_LABELS[v]}</option>)}</select></label>
 <label className="flex gap-2 items-start"><input type="checkbox" name="source_verified" required/>Conferi o cadastro no provedor e não estou inferindo a identidade pelo final do telefone.</label>
 {!row&&<label className="flex gap-2 items-start"><input type="checkbox" name="separate_subscription"/>Se houver final e data iguais, confirmei que é uma assinatura distinta.</label>}
 <label className="flex gap-2 items-start"><input type="checkbox" name="removal_verified"/>Somente para marcar retirada confirmada: conferi o acesso no WhatsApp.</label>
 <button className="w-full sm:w-auto rounded border border-line/40 px-4 py-2 font-semibold">{row?'Salvar conferência':'Cadastrar Elite'}</button>
 </form>}
// Defer each edit form (including its 24 language options) until the row
// is expanded. Labels remain legible without horizontal scrolling.
export function AccessRowCard({row,now,collision,filters}:{row:AccessRow;now:string;collision:CollisionStatus;filters:AccessListFilters}){
 const [opened,setOpened]=useState(false);
 return <details className="min-w-0 border-b border-line/20 py-3" onToggle={event=>setOpened(event.currentTarget.open)}>
  <summary className="cursor-pointer min-w-0">
   <div className="inline-grid w-[calc(100%_-_1.2rem)] min-w-0 align-top grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
    <div className="min-w-0"><span className="block text-xs text-paper/65">Telefone</span><strong>•••• {row.phone_last4}</strong></div>
    <div className="min-w-0"><span className="block text-xs text-paper/65">Idioma</span>{localeNames[row.locale]}</div>
    <div className="min-w-0"><span className="block text-xs text-paper/65">Vencimento</span>{row.expires_on?row.expires_on.split('-').reverse().join('/'):'N/D'}</div>
    <div className="min-w-0 break-words"><span className="block text-xs text-paper/65">Origem · Situação</span>{PROVIDER_LABELS[row.provider]} · {STATE_LABELS[row.review_state]}</div>
    {collision!=='unique'&&<p className="col-span-2 sm:col-span-4 text-xs font-semibold text-gold">{collision==='repeated'?'Final repetido; conferir identidade':'Colisão: N/D; confira a identidade no provedor'}</p>}
   </div>
  </summary>
  <p className="py-2 text-sm">{reviewHint(row,now)}</p>
  {opened&&<AccessForm row={row} filters={filters}/>}
 </details>
}
