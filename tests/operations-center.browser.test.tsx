import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {AppRouterContext} from "next/dist/shared/lib/app-router-context.shared-runtime";
import {chromium} from "playwright";
import {readFileSync} from "node:fs";
import {OpsPanel} from "../src/publisher/operations/OpsPanel";
import type {Snapshot,Work,Destination} from "../src/publisher/operations/model";
const w:Work={work_key:"fixture-work",parent_key:null,module:"formation",title:"Formação: fixture de título extenso para verificar layout da Central",objective:"Revisar lote",owner_id:"fixture",locale:"pt",priority:1,status:"active",phase:"Autoria e revisão",due_at:"2027-01-01T10:00:00Z",progress_done:180,progress_total:750,criterion:"Evidência validada",evidence:"Origem de prova fixture",reason:null,next_action:"Validar conteúdo antes da entrega.",origin_ref:"/admin/videos",private:false,version:1,updated_at:"2026-12-30T12:00:00Z",dependencies:[],history:[{action:"create_work",actor:"fixture",at:"2026-12-30T12:00:00Z"}],media:[]};
const s:Snapshot={admin:true,actor:"fixture",write_enabled:false,checked_at:"2026-12-30T12:00:00Z",counts:{total:1,done:0,active:1,pending:0,decisions:0},distribution:{total:0,planned:0,confirmed:0,unverified:0,recovery:0},work:[w],destinations:[],owners:[],metrics:[],quota:[],notifications:[]};
test("Central actual markup expands work on mobile and desktop light/dark, RTL, gate and unavailable state",async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
 const css=readFileSync(process.env.VI_OPS_CSS??"/tmp/vi-ops.css","utf8")+readFileSync("app/admin/admin.css","utf8");
 try{
 for(const width of [390,1280])for(const theme of ["dark","light"])for(const rtl of [false,true]){
 const page=await browser.newPage({viewport:{width,height:900}});
 const html=renderToStaticMarkup(<OpsPanel snapshot={s}/>);
 await page.setContent('<!doctype html><html lang="'+(rtl?"ar":"pt")+'" dir="'+(rtl?"rtl":"ltr")+'"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main class="admin-shell p-3" data-admin-theme="'+theme+'">'+html+'</main></body></html>');
 assert.equal(await page.getByRole("heading",{name:"Central operacional"}).count(),1);
 assert.equal(await page.getByRole("button",{name:"Novo trabalho"}).count(),0);
 await page.locator("summary").filter({hasText:w.title}).click();
 assert.ok(await page.getByText("Origem de prova fixture",{exact:false}).isVisible());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 if(width===390&&!rtl&&theme==="light"&&process.env.VI_OPS_SCREENSHOT)await page.screenshot({path:process.env.VI_OPS_SCREENSHOT,fullPage:true});
 await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:850}});
 await page.setContent(renderToStaticMarkup(<OpsPanel snapshot={null}/>));
 assert.ok(await page.getByText(/Schema de homologação ou acesso autorizado indisponível/).isVisible());
 await page.close();
 }finally{await browser.close();}
});

const makeDestination=(network:string,status:string,part=1):Destination=>({destination_key:JSON.stringify([network,network+"-pt","pt","fixture",part]),network,account_key:network+"-pt",locale:"pt",edition_key:"fixture",title:"Pauta fixture",format:"video",part,status,reason:null,visibility:"public",level:"lobo",approval:"yes",tz:"Asia/Kolkata",slot_at:"2026-12-30T12:00:00Z",stamp:"2026-12-30T12:00:00Z",receipt_id:status==="confirmed"?"fixture-id":null,permalink:null,conflict:false,origin:"observation",sha:null,owner_id:null,slot_start:null,slot_end:null,route_tz:null,next_action:null,route_reason:null,due_at:null,reserved_by:null,reserved_until:null,transfer_to:null,route_version:null,revision_sha:null});
test("matrix and recovery show independent destinations and receipts without horizontal overflow",async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
 const css=readFileSync(process.env.VI_OPS_CSS??"/tmp/vi-ops.css","utf8")+readFileSync("app/admin/admin.css","utf8");
 const snapshot={...s,destinations:[makeDestination("facebook","accepted"),makeDestination("youtube","confirmed"),makeDestination("threads","uncertain"),makeDestination("whatsapp","not_planned",2)],distribution:{total:4,planned:3,confirmed:1,unverified:2,recovery:1}};
 try{for(const width of [390,1280])for(const theme of ["dark","light"]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main class="admin-shell p-3" data-admin-theme="'+theme+'">'+renderToStaticMarkup(<OpsPanel snapshot={snapshot} initialTab="distribution"/>)+'</main></body></html>');
 assert.ok(await page.getByRole("heading",{name:"Matriz por edição e idioma"}).isVisible());
 await page.locator("summary").filter({hasText:"Pauta fixture"}).first().click();
 assert.ok(await page.locator("details[open] span").filter({hasText:/^Aceito \/ relatado$/}).first().isVisible());
 assert.ok(await page.locator("details[open] span").filter({hasText:/^Confirmado$/}).first().isVisible());
 assert.ok(await page.locator("details[open] span").filter({hasText:/^Conciliar$/}).first().isVisible());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.close();
 }}finally{await browser.close();}
});

test("global IANA calendar separates dated windows and deadlines by agent",async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
 const css=readFileSync(process.env.VI_OPS_CSS??"/tmp/vi-ops.css","utf8")+readFileSync("app/admin/admin.css","utf8");
 const snapshot={...s,destinations:[{...makeDestination("facebook","ready"),owner_id:"agent-a",slot_at:"2026-12-30T23:30:00Z"},{...makeDestination("youtube","accepted"),owner_id:"agent-b",slot_at:"2026-12-30T23:30:00Z"}],owners:[{id:"agent-a",label:"Agent A"},{id:"agent-b",label:"Agent B"}]};
 try{for(const width of [390,1280]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main class="admin-shell p-3" data-admin-theme="light">'+renderToStaticMarkup(<OpsPanel snapshot={snapshot} initialTab="calendar"/>)+'</main></body></html>');
 assert.ok(await page.getByRole("heading",{name:"Calendário global por agente"}).isVisible());
 assert.ok(await page.getByRole("heading",{name:"30/12/2026"}).isVisible());
 assert.ok(await page.getByRole("heading",{name:"Agent A"}).isVisible());
 assert.ok(await page.getByRole("heading",{name:"Agent B"}).isVisible());
 assert.ok(await page.getByRole("heading",{name:"01/01/2027"}).isVisible());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.close();
 }}finally{await browser.close();}
});

test("SSR mutation controls fail closed until hydrated, with no native GET submission",async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
 const destination={...makeDestination("facebook","ready"),owner_id:"other",transfer_to:"fixture",route_version:3};
 const snapshot={...s,write_enabled:true,destinations:[destination],distribution:{total:1,planned:1,confirmed:0,unverified:0,recovery:0}};
 try{
  const page=await browser.newPage({javaScriptEnabled:false});
  const router={back(){},forward(){},refresh(){},push(){},replace(){},prefetch(){}};
  const unavailable=async()=>({ok:false,message:"Unexpected test mutation"});
  await page.setContent(renderToStaticMarkup(<AppRouterContext.Provider value={router}><OpsPanel snapshot={snapshot} initialTab="distribution" handlers={{command:unavailable,importWork:unavailable}}/></AppRouterContext.Provider>));
  await page.locator("summary").filter({hasText:"Pauta fixture"}).first().click();
  await page.locator("summary").filter({hasText:"Pauta fixture"}).last().click();
  const acceptance=page.getByRole("button",{name:"Aceitar transferência",exact:true});
  assert.ok(await acceptance.isVisible());
  assert.ok(await acceptance.isDisabled());
  assert.equal(await acceptance.locator("xpath=ancestor::form").getAttribute("method"),"post");
  assert.equal(await acceptance.locator("xpath=ancestor::fieldset").evaluate((fieldset:HTMLFieldSetElement)=>fieldset.disabled && fieldset.matches(":disabled")),true);
  await page.close();
 }finally{await browser.close();}
});

test("executive focus controls and pre-paging readiness fit mobile and desktop",async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
 const css=readFileSync(process.env.VI_OPS_CSS??"/tmp/vi-ops.css","utf8")+readFileSync("app/admin/admin.css","utf8");
 const snapshot:Snapshot={...s,executive:{open:65,today:8,overdue:4,stale:2,no_evidence:5,no_deadline:3,done:10,paused:1},counts:{...s.counts,total:76,active:65,done:10},coordination:{planned:18,routed:0,agent_grants:0,agents_with_grants:0},view_scope:"work",pagination:{work_total:1,destination_total:0},work:[{...w,subtasks_total:8}]};
 try{for(const width of [390,1280])for(const theme of ["dark","light"]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main class="admin-shell p-3" data-admin-theme="'+theme+'">'+renderToStaticMarkup(<OpsPanel snapshot={snapshot} query={{focus:"overdue",opsPage_work:"2"}}/>)+'</main></body></html>');
  const today=page.getByRole("link",{name:/Vencem hoje \(BRT\)/});
  assert.ok(await today.isVisible());assert.match((await today.getAttribute("href"))??"",/focus=today/);assert.match((await today.getAttribute("href"))??"",/opsPage_work=1/);
  assert.equal(await page.getByRole("link",{name:/Em atraso/}).getAttribute("aria-current"),"page");
  assert.ok(await page.getByText("Exibindo: Em atraso").isVisible());
  assert.ok(await page.getByText(/Nenhum vínculo de módulo registrado/).isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await page.close();
 }}finally{await browser.close();}
});
