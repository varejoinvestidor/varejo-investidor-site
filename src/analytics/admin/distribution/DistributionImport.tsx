"use client";
import { useState,useRef } from "react";
import { importDistributionManifest } from "./actions";
import { parseManifest,parseAudit,NETWORKS,STATES } from "./model";

const button="min-h-[44px] rounded border border-line/30 px-4 py-2 text-sm font-semibold text-paper hover:border-paper focus-visible:outline focus-visible:outline-2 disabled:opacity-50";
export function DistributionImport({enabled}:{enabled:boolean}){
  const [text,setText]=useState("");
  const [confirmed,setConfirmed]=useState(false);
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState(false);
  const busy=useRef(false);
  let parsed:ReturnType<typeof parseManifest>|null=null,audit:ReturnType<typeof parseAudit>=null;
  let error="";
  if(text.trim()){
    try{
      if(text.length>1500000)throw new Error();
      const json:unknown=JSON.parse(text);
      audit=parseAudit(json);
      if(!audit)parsed=parseManifest(json);
    }catch{error="JSON inválido ou acima do limite. Nenhum dado enviado.";}
  }
  const states:Record<string,number>={};
  for(const r of parsed?.records??[])states[r.status]=(states[r.status]??0)+1;
  return <section className="min-w-0 space-y-4 rounded-xl border border-line/20 p-4 sm:p-6" aria-labelledby="dist-import">
    <h2 id="dist-import" className="text-xl font-semibold text-paper">Conciliação assistida · sem disparo</h2>
    <p className="text-sm text-paper/75">Cole somente o manifesto sanitizado v1 gerado a partir da Central/recibo existente (até 250 observações), ou o relatório JSON offline do auditor n8n. A análise abaixo é local; não contém envio de posts nem reativação do n8n. Não cole textos, arquivos, tokens, sinais, membros, dados pessoais, URLs privadas ou exportações CSV brutas.</p>
    <p className="text-sm font-semibold text-paper">{enabled?"Registro de observações habilitado nos dois gates.":"Registro desabilitado; somente prévia local."}</p>
    <label className="block font-medium text-paper" htmlFor="distribution-input">JSON sanitizado</label>
    <textarea id="distribution-input" rows={7} maxLength={1500000} value={text} disabled={pending}
      onChange={e=>{setText(e.target.value);setConfirmed(false);setMessage("");}}
      className="admin-control w-full min-w-0 rounded-md border border-line/30 p-3 font-mono text-xs focus-visible:outline"
      placeholder={'{"schema":"VI-distribution-observations-v1","records":[...]}'}/>
    <button type="button" className={button} onClick={()=>{setText("");setMessage("");setConfirmed(false);}} disabled={pending||!text}>Limpar prévia</button>
    {error&&<p role="alert" className="text-sm text-paper">{error}</p>}
    {parsed?.errors.length? <ul role="alert" className="list-inside list-disc break-words text-sm text-paper">{parsed.errors.slice(0,20).map((e,i)=><li key={i}>{e}</li>)}</ul>:null}
    {audit&&<div className="space-y-3 border-t border-line/20 pt-4" aria-label="Diagnóstico da exportação n8n">
      <h3 className="font-semibold">Exportação nativa · diagnóstico independente (não somar aos confirmados)</h3>
      <p className="text-xs text-paper/70">Corte {audit.asOf}. Recibo registrado no export não é nova leitura no destino. Lanes são controles, não publicações. Sem upload ou persistência desta prévia.</p>
      <div className="grid gap-3 md:grid-cols-2">{audit.networks.map(n=><article key={n.network} className="min-w-0 rounded border border-line/20 p-3">
        <h4 className="font-semibold">{NETWORKS[n.network]} · {n.publicationRecords} partes no export / {n.total} registros</h4>
        <ul className="mt-2 space-y-1 text-sm">{n.states.map(row=><li key={row.kind+row.state}>{row.kind==="lane"?"Controle":row.kind==="post"?"Publicação principal":"Resposta"}: {row.state==="verified"?"recibo registrado":row.state} · {row.count}</li>)}</ul>
        <p className="mt-3 text-sm font-semibold">{n.findings.length} achados; conciliar antes de reenviar.</p>
        <ul className="mt-1 list-inside list-disc text-xs break-words">{n.findings.slice(0,20).map((f,i)=><li key={i}>{f.severity} · {f.locale.toUpperCase()} · {f.kind} · linha {f.row_id}: {f.code}</li>)}</ul>
        {n.findings.length>20&&<p className="text-xs">Mais achados no arquivo original. Nenhuma ação automática.</p>}
      </article>)}</div>
    </div>}
    {parsed&&parsed.records.length>0&&<div className="space-y-3 border-t border-line/20 pt-4">
      <p role="status" className="font-semibold">{parsed.records.length} observações válidas · {parsed.repeated} repetições exatas no documento.</p>
      <ul className="flex flex-wrap gap-3 text-sm">{Object.entries(states).map(([state,count])=><li key={state}>{STATES[state as keyof typeof STATES]}: {count}</li>)}</ul>
      <p className="text-xs text-paper/70">Prévia dos estados declarados, sem consulta ao destino, sem contar novas publicações. A gravação registra evidências; não autoriza publicar, reenviar ou excluir.</p>
      {enabled&&<><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={pending} onChange={e=>setConfirmed(e.target.checked)}/> Conferi origem, conta, partes, fuso e recibos; o manifesto contém somente metadados autorizados.</label>
        <button type="button" className={button} disabled={!confirmed||pending} onClick={()=>{
          const records=parsed?.records;if(!records?.length||!confirmed||busy.current)return;
          busy.current=true;setPending(true);setConfirmed(false);
          void (async()=>{
            try {
              const result=await importDistributionManifest({schema:"VI-distribution-observations-v1",records});
              setMessage(result.ok?result.inserted+" novas observações; "+result.repeated+" já registradas. Nenhuma publicação executada.":result.message);
            } catch {setMessage("Resposta não conciliada. Confira as observações antes de repetir.");}
            finally {busy.current=false;setPending(false);}
          })();
        }}>{pending?"Registrando metadados...":"Registrar observações"}</button></>}
    </div>}
    {message&&<p role="status" className="break-words text-sm">{message}</p>}
  </section>;
}
