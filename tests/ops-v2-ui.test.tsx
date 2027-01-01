import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {OpsPanel} from "../src/publisher/operations/OpsPanel";
import {
 allowedTab,pageFor,tabHref,tabPageInfo,latestRecordedAt,displayCount,timeSample,
 workBlockers,priorityWorks,ownerName,readyWindowSummary,destinationBlockers,type Work,type Destination,type Snapshot,
} from "../src/publisher/operations/model";
const now=Date.parse("2026-12-31T21:00:00Z");
const work:Work={work_key:"old",parent_key:null,module:"formation",title:"Autoria",objective:"Produzir",owner_id:"unlabelled-agent",locale:"pt",priority:2,status:"active",phase:"Harpia (texto informado)",due_at:"2026-12-31T20:00:00Z",progress_done:0,progress_total:50,criterion:"Evidência",evidence:null,reason:null,next_action:"Conferir fontes",origin_ref:"/admin/videos",private:false,version:1,updated_at:"2026-12-28T21:00:00Z",dependencies:[],history:[],media:[]};
const destination:Destination={destination_key:"fixture",network:"facebook",account_key:"fb-pt",locale:"pt",edition_key:"pauta",title:"Pauta",format:"imagem",part:1,status:"ready",reason:null,visibility:"public",level:"lobo",approval:"yes",tz:"America/Sao_Paulo",slot_at:"2027-01-01T22:00:00Z",stamp:"2026-12-31T18:00:00Z",receipt_id:null,permalink:null,conflict:false,origin:"observation",sha:null,owner_id:"agent",slot_start:"2027-01-01T22:00:00Z",slot_end:"2027-01-01T22:15:00Z",route_tz:"America/Sao_Paulo",next_action:"Conferir conta",route_reason:null,due_at:null,reserved_by:null,reserved_until:null,transfer_to:null,route_version:1,revision_sha:"b".repeat(64),approved_revision:true};
const empty:Snapshot={admin:true,actor:"direction",write_enabled:false,checked_at:"2026-12-31T21:00:00Z",counts:{total:0,done:0,active:0,pending:0,decisions:0},distribution:{total:0,planned:0,confirmed:0,unverified:0,recovery:0},work:[],destinations:[],owners:[],metrics:[],quota:[],notifications:[]};

test("server tab route remembers independent page, filters, legacy page and role restrictions",()=>{
 const query={opsTab:"distribution",opsPage_distribution:"3",opsPage_work:"2",locale:"pt",owner:"agent",network:"facebook"};
 assert.equal(pageFor(query,"distribution"),3);
 assert.equal(pageFor(query,"work"),2);
 assert.equal(pageFor(query,"recovery"),1);
 assert.equal(pageFor({opsPage:"7"},"work"),7);
 assert.equal(pageFor({opsPage_work:"1.9"},"work"),1);
 assert.equal(allowedTab("settings",false),"work");
 assert.equal(allowedTab("metrics",true),"metrics");
 const params=new URL(tabHref("https://www.varejoinvestidor.com/admin/operacoes",query,"recovery",2)).searchParams;
 assert.equal(params.get("opsTab"),"recovery");
 assert.equal(params.get("opsPage_distribution"),"3");
 assert.equal(params.get("opsPage_work"),"2");
 assert.equal(params.get("opsPage_recovery"),"2");
 assert.equal(params.get("network"),"facebook");
 const scoped={...empty,view_scope:"recovery" as const,pagination:{work_total:0,destination_total:20},distribution:{...empty.distribution,total:300}};
 assert.equal(tabPageInfo(scoped,"recovery",1).hasNext,false);
 assert.equal(tabPageInfo(scoped,"distribution",1).hasNext,true);
 assert.equal(tabPageInfo(scoped,"metrics",1).hasNext,false);
});
test("readiness differentiates actual records, empty datasets and verified zero samples",()=>{
 assert.deepEqual(latestRecordedAt(empty),{at:null,global:false});
 assert.deepEqual(latestRecordedAt({...empty,work:[work],destinations:[destination]}),{at:destination.stamp,global:false});
 assert.deepEqual(latestRecordedAt({...empty,last_recorded_at:"2026-12-30T21:00:00Z"}),{at:"2026-12-30T21:00:00Z",global:true});
 assert.equal(displayCount(0,false),"N/D");
 assert.equal(displayCount(0,true),"0");
 assert.deepEqual(timeSample({prepare_samples:0,prepare_p50:0},"prepare"),{n:"0",p50:"N/D",p90:"N/D",note:"Sem amostras registradas"});
 assert.equal(timeSample({prepare_samples:2,prepare_p50:0,prepare_p90:2},"prepare").p90,"N/D");
 assert.equal(timeSample({prepare_samples:5,prepare_p50:0,prepare_p90:2},"prepare").p50,"0");
 assert.deepEqual(readyWindowSummary([destination],now),{slots:1,ready:1,notVerified:0});
 assert.ok(destinationBlockers({...destination,owner_id:null},now).includes("Titular N/D"));
 assert.equal(readyWindowSummary([{...destination,owner_id:null}],now).ready,0);
});
test("work blockers and next actions derive from evidence without claiming delegated identity",()=>{
 assert.equal(ownerName({agent:"Muse"},"agent"),"Muse");
 assert.equal(ownerName({},"unlabelled-agent"),"Identidade cadastrada sem rótulo confirmado");
 assert.ok(workBlockers(work,now).includes("Prazo vencido"));
 assert.ok(workBlockers(work,now).includes("Registro sem atualização há 48h ou mais"));
 assert.ok(!workBlockers({...work,status:"paused"},now).includes("Prazo vencido"));
 assert.deepEqual(priorityWorks([work,{...work,work_key:"urgent",priority:0}],now).map(w=>w.work_key),["urgent","old"]);
});
test("rendered panel displays query time, data freshness, zero distinction and no hidden publication controls",()=>{
 const panel=renderToStaticMarkup(<OpsPanel snapshot={empty} initialTab="distribution"/>);
 assert.match(panel,/Consultado em/);
 assert.match(panel,/A consulta não atualiza os dados/);
 assert.match(panel,/Não há destinos registrados neste recorte/);
 assert.match(panel,/Previstos <b>N\/D<\/b>/);
 assert.doesNotMatch(panel,/Novo trabalho \/ subtarefa/);
 const observed={...empty,work:[work],counts:{...empty.counts,total:1,active:1}};
 const dashboard=renderToStaticMarkup(<OpsPanel snapshot={observed}/>);
 assert.match(dashboard,/Prioridades nesta página/);
 assert.match(dashboard,/Titular cadastrado: Identidade cadastrada sem rótulo confirmado/);
 assert.match(dashboard,/Fase informada: Harpia/);
 assert.match(dashboard,/Prazo vencido/);
 const metrics=renderToStaticMarkup(<OpsPanel snapshot={{...empty,performance:{prepare_samples:0}}} initialTab="metrics"/>);
 assert.match(metrics,/Sem amostras registradas/);
 assert.match(metrics,/Taxa de confirmação: <strong>N\/D<\/strong>/);
});

test("v3 executive focus is based on server totals, exact links and a clear legacy fallback",()=>{
 const exec={open:65,today:8,overdue:4,stale:2,no_evidence:5,no_deadline:3,done:10,paused:1};
 const s:Snapshot={...empty,view_scope:"work",pagination:{work_total:1,destination_total:0},counts:{...empty.counts,total:76,active:65,done:10},executive:exec,coordination:{planned:18,routed:0,agent_grants:0,agents_with_grants:0},work:[{...work,subtasks_total:7}]};
 const html=renderToStaticMarkup(<OpsPanel snapshot={s} query={{opsTab:"work",focus:"overdue",opsPage_work:"2"}}/>);
 assert.match(html,/Foco operacional/);assert.match(html,/Contagens do recorte completo, antes da paginação/);
 assert.match(html,/Vencem hoje \(BRT\)/);assert.match(html,/Exibindo: Em atraso/);
 assert.match(html,/focus=today.*opsPage_work=1|opsPage_work=1.*focus=today/);
 assert.match(html,/Subtarefas visíveis: 7/);assert.match(html,/Nenhum vínculo de módulo registrado/);assert.match(html,/0\/18 destinos previstos no recorte/);
 const selected=renderToStaticMarkup(<OpsPanel snapshot={s} query={{workKey:"old"}}/>);
 assert.match(selected,/<details open="" id="work-old"/);
 const legacy=renderToStaticMarkup(<OpsPanel snapshot={empty} query={{focus:"today"}}/>);
 assert.match(legacy,/O filtro de foco necessita da revisão mais recente/);
 assert.doesNotMatch(legacy,/Foco operacional/);
 const global=renderToStaticMarkup(<OpsPanel snapshot={{...empty,readiness:[{hours:0,slots:121,ready:103},{hours:24,slots:75,ready:11}],distribution:{...empty.distribution,total:196}}} initialTab="distribution"/>);
 assert.match(global,/Prontidão das próximas 48h no recorte completo/);assert.match(global,/121/);assert.match(global,/103/);
 assert.equal(readyWindowSummary([{...destination,reason:"none"}],now).ready,1);
 assert.equal(readyWindowSummary([{...destination,sha:"a".repeat(64)}],now).ready,0);
});
