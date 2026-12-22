"use client";
import { useState } from "react";
import { previewBulkTranslation, insertBulkTranslationDrafts } from "../translation/bulkDraftActions";

export function BulkTranslationPreview({sourceId,writesEnabled}:{sourceId:string;writesEnabled:boolean}){
  const [result,setResult]=useState<Awaited<ReturnType<typeof previewBulkTranslation>>|null>(null);
  const [busy,setBusy]=useState(false);
  const [raw,setRaw]=useState("");
  const [selected,setSelected]=useState<string[]>([]);
  const [confirmed,setConfirmed]=useState(false);
  const [resultWrite,setResultWrite]=useState<Awaited<ReturnType<typeof insertBulkTranslationDrafts>>|null>(null);
  async function save(){
    if(!result?.ok||!confirmed||!selected.length||busy)return;
    setBusy(true);setConfirmed(false);
    try{setResultWrite(await insertBulkTranslationDrafts(sourceId,raw,result.sourceStamp,selected));}
    catch{setResultWrite({ok:false,error:"Resultado não verificado. Confira os rascunhos antes de encomendar outro lote."});}
    finally{setBusy(false);setSelected([]);}
  }
  async function preview(file:File){
    setResult(null);setResultWrite(null);setConfirmed(false);setSelected([]);setRaw("");
    if(file.size>450_000){setResult({ok:false,error:"Arquivo acima de 450 KB."});return;}
    setBusy(true);
    try{const contents=await file.text();setResult(await previewBulkTranslation(sourceId,contents));setRaw(contents);}
    catch{setResult({ok:false,error:"Não foi possível concluir a prévia."});}
    finally{setBusy(false);}
  }
  return <details className="rounded-lg border border-line/15 p-4">
    <summary className="cursor-pointer text-sm font-semibold">Conferir lote de traduções (até 5)</summary>
    <p className="mt-2 text-sm">{writesEnabled ? "Homologação: permite salvar somente rascunhos selecionados após confirmação." : "Prévia de homologação. Nada é salvo ou publicado."}</p>
    <label className="mt-2 block text-sm">Pacote JSON
      <input type="file" accept=".json,application/json" disabled={busy} className="ml-2"
        onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void preview(file);}}/>
    </label>
    {busy&&<p role="status">Validando pacote…</p>}
    {result&&!result.ok&&<p role="alert">{result.error}</p>}
    {result?.ok&&<ul className="mt-2 grid gap-3" aria-label="Resultado da conferência">
      {result.items.map(item=><li key={item.locale} className="rounded border border-line/15 p-3 text-sm break-words">
        <p><strong>{item.locale.toUpperCase()} · {item.title}</strong></p>
        {writesEnabled&&item.state==="preview"&&!resultWrite&&<label><input type="checkbox" checked={selected.includes(item.locale)} disabled={busy}
          onChange={e=>setSelected(current=>e.target.checked?[...current,item.locale]:current.filter(k=>k!==item.locale))}/> Selecionar {item.locale.toUpperCase()}</label>}
        <p>{item.minutes} min · {item.slug}</p>
        <p>{item.state==="blocked"?`Bloqueado: já existe (${item.existing?.status}).`:"Validado para revisão, não inserido."}</p>
        <p>Banner: {item.banner.title} · {item.banner.cta}</p>
        <a href={item.banner.href} target="_blank" rel="noopener noreferrer" className="underline">Conferir destino oficial</a>
        {item.existing&&<p><a href={`/admin/artigos/${item.existing.id}`} className="underline">Abrir versão já existente</a></p>}
      </li>)}
    </ul>}
    {writesEnabled&&result?.ok&&!!selected.length&&!resultWrite&&<div className="mt-3 space-y-2">
      <label className="block text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/> Confirmo inserir somente estes {selected.length} rascunhos, sem publicar.</label>
      <button type="button" disabled={!confirmed||busy} onClick={()=>void save()} className="rounded border border-line/20 px-3 py-2 disabled:opacity-50">Inserir rascunhos selecionados</button>
    </div>}
    {resultWrite&&!resultWrite.ok&&<p role="alert">{resultWrite.error}</p>}
    {resultWrite?.ok&&<ul className="mt-3 text-sm" aria-label="Recibos da inserção">
      {resultWrite.receipts.map(x=><li key={x.locale}>{x.locale.toUpperCase()}: {
        x.state==="created"&&x.id?<a className="underline" href={`/admin/artigos/${x.id}`}>Rascunho criado, abrir para revisão</a>:
          x.state==="conflict"?"Conflito: nada sobrescrito":x.state==="source_changed"?"Origem alterada":x.state==="not_attempted"?"Não tentado":"Não verificado; conferir o Admin antes de repetir"
      }</li>)}
    </ul>}
  </details>;
}
