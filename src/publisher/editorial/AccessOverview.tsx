import React from "react";
import {MODULES,dateText} from "../operations/model";
import {accessOverview,type EditorialDirectory,type EditorialModuleGrant} from "./accessOverview";
type Props={directory:EditorialDirectory;modules:EditorialModuleGrant[]|null;applicationEnabled:boolean};
export function EditorialAccessOverview({directory,modules,applicationEnabled}:Props){
 const overview=accessOverview(directory,modules,applicationEnabled);
 return <div className="space-y-4">
  <section className="admin-panel p-4 space-y-3" aria-label="Estado da configuração">
   <h2 className="font-semibold text-lg">Prontidão dos acessos individuais</h2>
   <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
    <p>Aplicação: <b className={overview.applicationEnabled?"text-paper":"text-fall"}>{overview.applicationEnabled?"habilitada":"desligada"}</b></p>
    <p>Banco: <b className={overview.databaseEnabled?"text-paper":"text-fall"}>{overview.databaseEnabled?"habilitado":"desligado"}</b></p>
   </div>
   <p className="text-sm">{overview.accessConfigured?"Ambos os gates estão habilitados. A autenticação e a autorização real ainda dependem das verificações no servidor.":overview.databaseEnabled?"A interface está desligada, mas o banco está habilitado: chamadas diretas autorizadas podem continuar disponíveis. Revise o gate do banco.":"Banco editorial desligado. Acesso editorial não liberado pelos dois gates. A consulta pela direção não habilita agentes nem concede permissões."}</p>
   <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
    {[["Identidades registradas",overview.identities.length],["Aprovações cadastradas",overview.approved],["Identidades com escopos válidos",overview.validConfigured],["Vínculos de módulo",overview.moduleCount??"N/D"]].map(([label,value])=><div key={label} className="border border-line/20 p-3 rounded-lg"><dt className="text-xs text-paper/70">{label}</dt><dd className="text-2xl font-semibold">{value}</dd></div>)}
   </dl>
   <p className="text-xs text-paper/70">Aprovação cadastrada não comprova identidade confirmada, sessão válida, posse da conta, reserva ou publicação.</p>
   {modules===null?<p className="text-sm text-fall">Não foi possível consultar os módulos da Central. N/D não significa ausência de permissões.</p>:null}
   {overview.unlinked!==null&&overview.unlinked>0?<p className="text-sm text-fall">Há {overview.unlinked} vínculo(s) sem identidade correspondente no inventário consultado. Concilie antes de ativar.</p>:null}
  </section>
  <section className="admin-panel p-4 space-y-3" aria-label="Identidades e escopos registrados">
   <h2 className="font-semibold text-lg">Identidades e escopos registrados</h2>
   {!overview.identities.length?<p className="text-sm">Nenhuma identidade editorial cadastrada neste inventário. Cadastre uma conta Auth exclusiva para cada agente, com confirmação de titularidade e aprovação separada.</p>:overview.identities.map(({agent,grants,scopesValid,moduleWithoutScope})=><details className="border-t border-line/20 pt-3" key={agent.user_id}>
    <summary className="cursor-pointer break-words"><b>{agent.label}</b> · {agent.enabled?"Aprovação cadastrada":"Desabilitada"} · {agent.scopes.length} escopo(s)</summary>
    <div className="mt-2 space-y-2 text-sm">
     <p>UUID Auth: <span className="break-all">{agent.user_id}</span></p>
     <p>Módulos: {grants===null?"N/D":grants.length?grants.map(g=>MODULES[g]).join(", "):"Nenhum vínculo registrado"}</p>
     {!scopesValid?<p className="text-fall">Escopos divergentes das regras atuais. Revisão necessária.</p>:null}
     {moduleWithoutScope.length?<p className="text-fall">Módulo sem escopo correspondente: {moduleWithoutScope.map(g=>MODULES[g]).join(", ")}.</p>:null}
     {!agent.scopes.length?<p>Nenhum escopo registrado.</p>:<ul className="space-y-2">{agent.scopes.map((s,i)=><li key={i} className="border border-line/20 rounded p-2 break-all">{s.network} · {s.account_key} · {s.locale.toUpperCase()} · {s.operation==="article_draft"?"Preparar artigo":s.operation==="receipt"?"Registrar recibo":s.operation}</li>)}</ul>}
    </div>
   </details>)}
  </section>
  <section className="admin-panel p-4 space-y-3" aria-label="Escopos compartilhados">
   <h2 className="font-semibold text-lg">Escopos de recibo compartilhados</h2>
   <p className="text-sm">Uma permissão de recibo não é uma reserva de publicação. Escopos compartilhados exigem rota e titular exclusivos por destino.</p>
   {!overview.shared.length?<p className="text-sm">Nenhum escopo de recibo compartilhado entre aprovações com escopos válidos.</p>:<ul className="space-y-2">{overview.shared.map(x=><li key={JSON.stringify(x.scope)} className="rounded border border-line/20 p-2 text-sm break-words"><p className="break-all">{x.scope.network} · {x.scope.account_key} · {x.scope.locale.toUpperCase()}</p><p>{x.owners.map(a=>a.label).join(", ")}</p></li>)}</ul>}
  </section>
  <details className="admin-panel p-4 space-y-2"><summary className="cursor-pointer font-semibold">Histórico de configuração ({directory.audit.length})</summary>
   {directory.audit.length?directory.audit.map((row,i)=><p key={i} className="break-all text-xs">{dateText(row.recorded_at)} · {row.action} · operador {row.actor_id} · {row.target_key}</p>):<p className="text-sm">Sem alterações registradas neste inventário.</p>}
  </details>
 </div>;
}
