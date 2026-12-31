import React from "react";
import { NETWORKS,FORMATS,NETWORK_FORMATS,STATES,ENVIRONMENTS,LEVELS,REASONS,SOURCES,CONFLICTS,LOCALES,PART_TYPES,
  filterParts,summary,formatInstant,stateOf,partIdentity,distributionFilters,distributionPage,type CurrentPart,type RecordV1 } from "./model";
import type { DistributionData } from "./data";
import type { PublisherDashboardCounts } from "../../../publisher/admin/dashboardCounts";
type Inventory={id:string;label:string;network:string;locale:string;publication:string|null}[];
const fmt=new Intl.NumberFormat("pt-BR");
const value=(n:number|null|undefined)=>n===null||n===undefined?"N/D":fmt.format(n);
const box="min-w-0 rounded-xl border border-line/20 bg-paper/[0.02] p-4";
const field="min-h-[44px] w-full min-w-0 rounded-md border border-line/30 admin-control px-3 text-sm text-paper focus-visible:outline focus-visible:outline-2";
const statuses={...STATES,conflict:"Conflito · conciliar"};
const label=(map:Record<string,string>,key:string)=>map[key]??"N/D";
const stageNames={prepare_seconds:"Preparo",reserve_seconds:"Reserva / espera",send_seconds:"Envio",receipt_seconds:"Até recibo"};
const reasonText=(r:RecordV1)=>REASONS[r.reason];
const list=(map:Record<string,string>)=>Object.entries(map).map(([key,label])=>({key,label}));
const localeName=new Intl.DisplayNames("pt-BR",{type:"language"});
const queryText=(x:unknown)=>typeof x==="string"&&x.length<=120?x:"";
const isKey=(map:object,x:string)=>Object.prototype.hasOwnProperty.call(map,x)?x:"";
const duration=(x:number|null)=>x===null?"N/D":x<60?fmt.format(x)+" s":fmt.format(Math.round(x/6)/10)+" min";
function Badge({part}:{part:CurrentPart}){
  const s=stateOf(part);
  return <span className={"inline-block rounded border border-line/30 px-2 py-1 text-xs font-semibold "+(s==="confirmed"?"text-rise":s==="uncertain"||s==="conflict"||s==="failed"?"text-fall":"text-paper")}>{statuses[s]}</span>;
}
function Filter({name,title,options,selected}:{name:string;title:string;options:{key:string;label:string}[];selected:string}){
  return <label className="grid min-w-0 gap-1 text-xs font-semibold text-paper/80">{title}<select name={name} aria-label={title} className={field} defaultValue={selected}>
    <option value="">Todos</option>{options.map(x=><option key={x.key} value={x.key}>{x.label}</option>)}
  </select></label>;
}
function Metric({title,amount,note}:{title:string;amount:string;note:string}){
  return <article className={box}><p className="text-sm text-paper/75">{title}</p><p className="my-1 break-words text-2xl font-bold tabular-nums">{amount}</p><p className="text-xs text-paper/65">{note}</p></article>;
}
function ShareBar({title,confirmed,total,description}:{title:string;confirmed:number;total:number;description:string}){
  return <div className="space-y-1"><div className="flex flex-wrap justify-between gap-1 text-sm"><span className="font-medium">{title}</span><span className="tabular-nums">{confirmed}/{total}</span></div>
    <div className="h-2 rounded bg-paper/10" role="img" aria-label={title+": "+description}>
      <div className="h-2 rounded bg-paper/70" style={{width:total?100*confirmed/total+"%":"0%"}}/>
    </div><p className="text-xs text-paper/65">{description}</p></div>;
}
function PartCard({part,account}:{part:CurrentPart;account:string}){
  const r=part.record;
  return <article className="min-w-0 space-y-3 rounded-lg border border-line/20 p-3" aria-label={"Parte "+r.part_index}>
    <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-semibold">{PART_TYPES[r.part_type]} {r.part_index}/{r.part_count??"N/D"} · {FORMATS[r.format]}</h4><Badge part={part}/></div>
    <dl className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 break-words text-xs sm:grid-cols-2 lg:grid-cols-3">
      <div><dt className="text-paper/65">Conta e rota</dt><dd>{account} · {ENVIRONMENTS[r.environment]}</dd></div>
      <div><dt className="text-paper/65">Janela / data BRT</dt><dd>{formatInstant(r.edition_at,"America/Sao_Paulo")} BRT</dd></div>
      <div><dt className="text-paper/65">Janela / data local</dt><dd>{formatInstant(r.edition_at,r.local_tz)} {r.local_tz??""}</dd></div>
      <div><dt className="text-paper/65">Observado (BRT)</dt><dd>{formatInstant(r.observed_at,"America/Sao_Paulo")} BRT</dd></div>
      <div><dt className="text-paper/65">Recibo (BRT)</dt><dd>{r.verified_at?formatInstant(r.verified_at,"America/Sao_Paulo")+" BRT":"N/D"}</dd></div>
      <div><dt className="text-paper/65">Motivo / próximo passo</dt><dd>{reasonText(r)}{stateOf(part)==="uncertain"||stateOf(part)==="conflict"?" · somente conciliar, sem reenvio":""}</dd></div>
      <div><dt className="text-paper/65">Tentativas / observações</dt><dd>{value(r.attempts)} / {value(part.observations)}</dd></div>
      <div><dt className="text-paper/65">Trava na última observação</dt><dd>{({free:"Livre",reserved:"Reservada",conflict:"Conflito",nd:"N/D"})[r.lock_state]}</dd></div>
      <div><dt className="text-paper/65">Aprovação registrada</dt><dd>{({yes:"Sim",no:"Não",nd:"N/D"})[r.approval]}</dd></div>
      <div><dt className="text-paper/65">Origem / evidência</dt><dd>{SOURCES[r.source]} · {({none:"N/D",native_ui:"Interface nativa",provider_read:"Consulta ao destino",export_receipt:"Recibo exportado",operator_report:"Relato do operador",api_accept:"Aceite API",publisher_record:"Cadastro Publisher"})[r.evidence]}</dd></div>
      <div><dt className="text-paper/65">Identificador de recibo</dt><dd className="break-all">{r.visibility==="private"?(r.receipt_id?"Hash opaco preservado":"N/D"):r.receipt_id??"N/D"}</dd></div>
      <div><dt className="text-paper/65">Comprovante público</dt><dd>{r.permalink&&r.visibility==="public"?<a className="underline underline-offset-2 text-paper" href={r.permalink} target="_blank" rel="noopener noreferrer">Abrir link observado ↗</a>:r.visibility==="private"?"Privado, sem link":"N/D"}</dd></div>
    </dl>
    <p className="break-words text-xs text-paper/70">Tempos: {Object.entries(stageNames).map(([k,name])=>name+" "+duration(r[k as keyof typeof stageNames])).join(" · ")}</p>
    {part.conflicts.length>0&&<p className="text-sm font-semibold text-fall" role="alert">{part.conflicts.map(c=>CONFLICTS[c]).join(" · ")}. Não contar como confirmação nem reenviar.</p>}
  </article>;
}
export function DistributionPanel({data,articleCounts,inventory,range,query}:{
  data:DistributionData;articleCounts:PublisherDashboardCounts|null;inventory:Inventory;
  range:{days:number;from:string;to:string;label:string};query:Record<string,string|string[]|undefined>
}){
  const accountOptions=new Map(inventory.map(x=>[x.id,{key:x.id,label:x.label+" · "+x.network+" · "+x.locale.toUpperCase()}]));
  accountOptions.set("whatsapp-harpia-pt",{key:"whatsapp-harpia-pt",label:"Harpia Elite PT · metadata privada"});
  accountOptions.set("site-publisher",{key:"site-publisher",label:"Publisher · site"});
  for(const p of data.parts)if(!accountOptions.has(p.record.account_key))accountOptions.set(p.record.account_key,{key:p.record.account_key,label:p.record.account_key+" · conferir cadastro"});
  for(const key of data.report?.accounts??[])if(!accountOptions.has(key))accountOptions.set(key,{key,label:key+" · conferir cadastro"});
  const filters=distributionFilters(query);
  const filtered=filterParts(data.parts.filter(p=>p.record.edition_at>=range.from&&p.record.edition_at<range.to),filters);
  const local=summary(filtered,data.parts);
  // The production candidate obtains complete aggregate counters from one database statement,
  // keeping the page's details separate. Local component tests may use a bounded fixture.
  const remote=data.report;
  const total=remote?.total??filtered.length;
  const states=remote?.states??local.states;
  const stats={...local,...(remote?{states,reasons:remote.reasons,byNetwork:remote.byNetwork,byDay:remote.byDay,stages:remote.stages,
    complete:remote.complete,confirmed:states.confirmed??0,held:(states.held??0)+(states.failed??0)+(states.expired??0),uncertain:(states.uncertain??0)+(states.conflict??0)}:{})};
  const selectedParts=new Set(filtered.map(p=>partIdentity(p.record)));
  const available=data.state!=="unavailable"&&total>0;
  const count=(n:number)=>available?value(n)+(data.state==="partial"?"*":""):"N/D";
  const pageSize=12;
  const maxPage=remote?.pageCount??Math.max(1,Math.ceil(stats.editions.length/pageSize));
  const page=remote?.page??Math.max(1,Math.min(maxPage,distributionPage(query)));
  const editions=remote?stats.editions:stats.editions.slice((page-1)*pageSize,page*pageSize);
  const href=(p:number)=>{
    const params=new URLSearchParams({view:"historico",period:String(range.days),pagina:String(p)});
    for(const [k,v] of Object.entries({rede:filters.network,conta:filters.account,idioma:filters.locale,formato:filters.format,estado:filters.status,ambiente:filters.environment,nivel:filters.level,motivo:filters.reason}))if(v)params.set(k,v);
    return "/admin/distribuicao?"+params.toString();
  };
  return <section lang="pt-BR" dir="ltr" className="min-w-0 space-y-6" aria-labelledby="distribution-title">
    <header className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-paper/65">Publicação e conteúdo · direção · Varejo Investidor</p>
      <h1 id="distribution-title" className="text-3xl font-serif text-paper">Distribuição e acompanhamento</h1>
      <p className="max-w-4xl text-sm leading-relaxed text-paper/75">Histórico operacional consolidado por edição, parte, destino, formato e ambiente. Story, status, vídeo, artigo, post e respostas são entregas distintas. A confirmação é a evidência registrada pela fonte; este Admin não consulta automaticamente cada feed. Agendamento, aceite, QA de mídia ou recibo de exportação não equivale a confirmação no destino.</p>
      <div className="flex flex-wrap gap-4 text-sm"><a className="underline" href="/admin/vi-administrador/redes-sociais">Perfis e crescimento</a><a className="underline" href="/admin/vi-administrador/conexoes">Saúde das conexões</a><a className="underline" href="/admin/agendamentos">Agenda Publisher</a></div>
      <p className="text-xs text-paper/65">n8n pausado nesta operação. Este painel é uma projeção de observações existentes, não outra fila ou publicador. Consulta {formatInstant(data.checkedAt,"America/Sao_Paulo")} BRT; Muse é independente.</p>
    </header>
    {data.state==="unavailable"&&<div role="status" className={box}><strong>Histórico de distribuição indisponível (N/D).</strong><p className="mt-1 text-sm text-paper/75">Schema de revisão pode não ter sido aplicado ou a fonte está indisponível. Não significa zero publicações, zero falhas ou conta inativa. As fontes existentes e a prévia independente permanecem acessíveis.</p></div>}
    {data.state==="partial"&&<div role="status" className={box}><strong>Cobertura parcial *</strong><p className="text-sm text-paper/75">Resposta de leitura inconsistente. Valores com * refletem somente os registros carregados, não o total. Conclusão de edição e taxas totais não são certificadas.</p></div>}
    <form action="/admin/distribuicao" className="grid gap-3 rounded-xl border border-line/20 p-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Filtrar distribuição"><input type="hidden" name="view" value="historico"/>
      <label className="grid gap-1 text-xs font-semibold text-paper/80">Período por data da edição (BRT)
        <select name="period" className={field} defaultValue={String(range.days)}>{[7,30,90].map(n=><option key={n} value={n}>{n} dias</option>)}</select></label>
      <Filter name="rede" title="Rede" options={list(NETWORKS)} selected={filters.network}/>
      <Filter name="conta" title="Conta / canal" options={[...accountOptions.values()].sort((a,b)=>a.label.localeCompare(b.label,"pt-BR"))} selected={filters.account}/>
      <Filter name="idioma" title="Idioma do conteúdo" options={LOCALES.map(key=>({key,label:(localeName.of(key)??key)+" ("+key.toUpperCase()+")"}))} selected={filters.locale}/>
      <Filter name="formato" title="Formato" options={list(FORMATS)} selected={filters.format}/>
      <Filter name="estado" title="Estado" options={list(statuses)} selected={filters.status}/>
      <Filter name="ambiente" title="Ambiente" options={list(ENVIRONMENTS)} selected={filters.environment}/>
      <Filter name="nivel" title="Nível" options={list(LEVELS)} selected={filters.level}/>
      <Filter name="motivo" title="Motivo" options={list(REASONS)} selected={filters.reason}/>
      <button className={field+" self-end font-semibold"} type="submit">Aplicar filtros</button><a className="self-end p-3 text-center text-sm underline" href="/admin/distribuicao?view=historico">Limpar filtros</a>
    </form>
    {!total&&data.state!=="unavailable"&&<p role="status" className={box+" text-sm"}>Nenhuma observação registrada no recorte. Sem cobertura, os resultados efetivos permanecem N/D.</p>}
    <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores de distribuição">
      <Metric title="Partes observadas" amount={count(total)} note="Chave pauta × conta × idioma × parte, sem duplicar histórico."/>
      <Metric title="Confirmadas no destino" amount={count(stats.confirmed)} note="Recibos nativos/consulta e sem conflito."/>
      <Metric title="Edições completas" amount={data.state==="ready"?count(stats.complete):"N/D"} note="Todas as partes previstas confirmadas; 1+4 Threads = uma edição."/>
      <Metric title="Retidas, falhas e vencidas" amount={count(stats.held)} note="Problemas registrados, não uma autorização de reenvio."/>
      <Metric title="Agendadas" amount={count(stats.states.scheduled??0)} note="Ainda sem comprovação de entrega."/>
      <Metric title="Tentativas incertas / conflitos" amount={count(stats.uncertain)} note="Conciliação obrigatória; não reenviar."/>
      <Metric title="Aceitas sem confirmação" amount={count(stats.states.accepted??0)} note="Retorno API não é entrega."/>
      <Metric title="Recibos exportados" amount={count(stats.states.receipt_recorded??0)} note="Registro da fonte; sem nova verificação. Separado dos confirmados."/>
    </div>
    <section className="grid min-w-0 gap-4 xl:grid-cols-2" aria-label="Gráficos operacionais">
      <div className={box+" space-y-3"}><h2 className="text-lg font-semibold">Partes por rede · confirmação no recorte</h2>
        {Object.entries(NETWORKS).map(([network,name])=>{const row=stats.byNetwork[network];return row?
          <ShareBar key={network} title={name} confirmed={row.confirmed} total={row.total} description={row.confirmed+" confirmadas; "+row.held+" retidas/falhas/vencidas; "+row.uncertain+" incertas/conflitos"}/>:
          <p key={network} className="flex justify-between gap-3 text-sm text-paper/75"><span>{name}</span><span>N/D</span></p>;})}
      </div>
      <div className={box+" space-y-3"}><h2 className="text-lg font-semibold">Dias com observações</h2>
        <p className="text-xs text-paper/65">Agrupado pela data da edição BRT. Ausência de registro não representa zero entregas.</p>
        {Object.entries(stats.byDay).sort(([a],[b])=>b.localeCompare(a)).map(([day,row])=><ShareBar key={day} title={day.split("-").reverse().join("/")} confirmed={row.confirmed} total={row.total} description="Confirmações / partes observadas"/>)}
        {!Object.keys(stats.byDay).length&&<p className="text-sm text-paper/65">N/D</p>}
      </div>
    </section>
    <section className="grid gap-4 xl:grid-cols-2" aria-label="Formatos, falhas e tempos">
      <div className={box}><h2 className="text-lg font-semibold">Formatos por rede</h2>
        <p className="mb-3 text-xs text-paper/65">Combinações previstas no catálogo de formatos. N/D sem observações; não significa que a rota está ativa.</p>
        <div className="space-y-3">{Object.entries(NETWORKS).map(([network,name])=><div key={network} className="break-words border-b border-line/15 pb-2"><h3 className="text-sm font-semibold">{name}</h3>
          <ul className="mt-1 flex flex-wrap gap-1">{NETWORK_FORMATS[network as keyof typeof NETWORKS].map(format=>{
            const n=remote?.formatMatrix[network+":"+format]??(remote?0:filtered.filter(p=>p.record.network===network&&p.record.format===format).length);
            return <li className="rounded border border-line/20 px-2 py-1 text-xs" key={format}>{FORMATS[format]} {n?value(n):"N/D"}</li>;
          })}</ul></div>)}</div>
      </div>
      <div className="space-y-4 min-w-0">
        <div className={box}><h2 className="text-lg font-semibold">Causas de retenção e falha</h2>
          <ul className="mt-3 grid gap-2 text-sm">{Object.entries(stats.reasons).sort((a,b)=>b[1]-a[1]).map(([key,n])=><li className="flex flex-wrap justify-between gap-2" key={key}><span>{label(REASONS,key)}</span><span>{n}</span></li>)}</ul>
          {!Object.keys(stats.reasons).length&&<p className="text-sm text-paper/65">Nenhuma causa registrada no recorte (não certifica ausência de falhas).</p>}
        </div>
        <div className={box}><h2 className="text-lg font-semibold">Tempo por etapa</h2><p className="text-xs text-paper/65">Duração informada pela fonte, não calculada de timestamps não observados. P90 a partir de cinco amostras.</p>
          <div className="mt-3 grid gap-2">{Object.entries(stats.stages).map(([key,stage])=><div key={key} className="rounded border border-line/20 p-2 text-sm">
            <strong>{stageNames[key as keyof typeof stageNames]}</strong><p>Mediana {duration(stage.median)} · P90 {duration(stage.p90)} · n={stage.n}</p></div>)}</div>
        </div>
      </div>
    </section>
    <section className="space-y-4" aria-label="Detalhamento por edição">
      <h2 className="text-xl font-semibold">Edições e comprovantes</h2>
      <p className="text-sm text-paper/75">As partes aparecem sob a mesma chave de edição por destino. Edição completa só com quantidade prevista conhecida e todos os recibos confirmados. Filtros por parte não alteram a composição integral registrada no período.</p>
      {editions.map(e=>{
        const first=e.parts[0].record;
        const account=accountOptions.get(first.account_key)?.label??first.account_key;
        const shown=e.parts.filter(p=>selectedParts.has(partIdentity(p.record)));
        return <article key={e.key} className={box+" space-y-3"}>
          <header className="min-w-0 space-y-1"><p className="text-xs font-semibold uppercase">{NETWORKS[first.network]} · {first.locale.toUpperCase()} · {LEVELS[first.level]}</p>
            <h3 className="break-words text-lg font-semibold">{first.visibility==="private"?"Rotina privada Harpia":first.topic_key.replace(/[-_]/g," ")}</h3>
            <p className="break-words text-sm text-paper/75">{account}</p>
            <p className="text-sm font-semibold">{e.conflict?"Conflito · conciliar":data.state==="partial"?"Cobertura parcial":e.complete?"Edição integral confirmada":"Edição sem confirmação integral"} · {e.confirmed}/{e.expected??"N/D"} partes confirmadas; {e.parts.length} registradas{e.missing!==null&&e.missing>0?", "+e.missing+" sem observação":""}</p>
            {first.visibility==="public"&&<p className="break-all text-xs text-paper/65">Chave: {first.edition_key}</p>}
            {shown.length!==e.parts.length&&<p className="text-xs text-paper/70">Exibindo {shown.length} das {e.parts.length} partes por filtro.</p>}
          </header>
          <div className="grid min-w-0 gap-3">{shown.map(part=><PartCard key={partIdentity(part.record)} part={part} account={account}/>)}</div>
        </article>;
      })}
      {maxPage>1&&<nav className="flex flex-wrap justify-center gap-3" aria-label="Páginas de edições">
        {page>1&&<a className="min-h-[44px] rounded border border-line/20 p-3 text-sm" href={href(page-1)}>Anterior</a>}
        <span className="p-3 text-sm">Página {page} de {maxPage}</span>
        {page<maxPage&&<a className="min-h-[44px] rounded border border-line/20 p-3 text-sm" href={href(page+1)}>Próxima</a>}
      </nav>}
    </section>
    <section className={box+" space-y-3"} aria-labelledby="existing-sources"><h2 id="existing-sources" className="text-lg font-semibold">Fontes já existentes · não somar ao histórico de distribuição</h2>
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <article className="min-w-0 rounded border border-line/20 p-3"><h3 className="font-semibold">Publisher · registro atual (todos os períodos)</h3>
          <p className="text-xs text-paper/65">Estado do cadastro do banco do site, não verificação da URL pública nem contagem do acervo estático.</p>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">{([["Publicado no cadastro","published"],["Agendado","scheduled"],["Rascunho","draft"],["Revisão","review"]] as const).map(([name,key])=><div key={key}><dt>{name}</dt><dd className="font-semibold">{value(articleCounts?.[key])}</dd></div>)}</dl>
        </article>
        <article className="min-w-0 rounded border border-line/20 p-3"><h3 className="font-semibold">Inventário de perfis sociais</h3>
          <p className="text-xs text-paper/65">A fonte mantém perfis conhecidos e a última publicação pública registrada; não é um histórico exaustivo e omite canais privados.</p>
          <p className="mt-2 text-sm">{inventory.length} perfis catalogados; {inventory.filter(x=>x.publication).length} com referência pública registrada.</p>
          <a className="mt-2 inline-flex min-h-[44px] items-center text-sm underline" href="/admin/vi-administrador/redes-sociais">Consultar perfis e medições ↗</a>
        </article>
      </div>
    </section>
  </section>;
}
