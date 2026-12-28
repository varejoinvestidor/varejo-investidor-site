import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {chromium} from "playwright";
import {readFileSync} from "node:fs";
import {DistributionPanel} from "../src/analytics/admin/distribution/DistributionPanel";
import {validateRecord,dateRange,type CurrentPart} from "../src/analytics/admin/distribution/model";
const row={network:"threads",account_key:"threads-pt",locale:"pt",level:"lobo",format:"image",edition_key:"fixture",topic_key:"fixture-qa",
 part_index:1,part_count:5,part_type:"root",edition_at:"2026-12-28T10:30:00.000Z",local_tz:"America/Sao_Paulo",observed_at:"2026-12-28T10:35:00.000Z",
 verified_at:"2026-12-28T10:34:00.000Z",environment:"tela2",status:"confirmed",reason:"none",evidence:"native_ui",receipt_id:"fixture",permalink:null,
 source:"native",source_ref:"fixture",visibility:"public",attempts:1,lock_state:"free",approval:"yes",prepare_seconds:50,send_seconds:0};
test("actual panel component: 390px/1280px, complete filters/format matrix, empty and loaded",async()=>{
  const record=validateRecord(row).record;assert.ok(record);
  const parts:CurrentPart[]=[{record,conflicts:[],observations:1}];
  const browser=await chromium.launch({headless:true});
  const css=readFileSync(process.env.VI_DIST_CSS??"/tmp/vi-dist.css","utf8");
  try{
    for(const width of [390,1280]){
      const page=await browser.newPage({viewport:{width,height:850}});
      for(const [state,data] of [["ready",parts],["unavailable",[]]] as const){
        const html=renderToStaticMarkup(<DistributionPanel data={{state,parts:[...data],importEnabled:false,checkedAt:"2026-12-28T10:35:00Z"}}
           articleCounts={null} inventory={[]} range={dateRange("30",new Date("2026-12-28T11:00Z"))} query={{}}/>);
        await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main style="padding:12px;max-width:100%">'+html+'</main></body></html>');
        assert.equal(await page.getByRole("heading",{name:"Distribuição e acompanhamento"}).count(),1);
        assert.equal(await page.getByRole("combobox",{name:"Formato",exact:true}).count(),1);
        assert.equal(await page.getByRole("heading",{name:"Formatos por rede"}).count(),1);
        assert.equal(await page.getByRole("heading",{name:"Story",exact:true}).count(),0);
        assert.ok((await page.locator("body").innerText()).includes("Story N/D"));
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
        if(state==="ready")assert.ok((await page.locator("body").innerText()).includes("1/5 partes confirmadas"));
        else assert.ok((await page.locator("body").innerText()).includes("Histórico de distribuição indisponível (N/D)."));
      }
      await page.close();
    }
  }finally{await browser.close();}
});

import {VideoChecklistMatrix} from "../src/publisher/editorial/VideoChecklistMatrix";
import {NETWORK_LABELS,type VideoChecklistItem} from "../src/publisher/editorial/videoChecklistModel";
test("video checklist compact: one row per edition, nine networks, mobile no overflow or inline forms",async()=>{
 const items:VideoChecklistItem[]=["pt","en"].flatMap(locale=>NETWORK_LABELS.map(([network])=>({edition_key:"btc-"+locale,topic_key:"bitcoin-resultado",recorded_on:"2026-12-28",locale,version:"fixture",production_state:"ready",media_sha256:"a".repeat(64),network,account_key:network+"-"+locale,slot_at:null,evidence_state:network==="facebook"?"reported":network==="youtube"?"confirmed":network==="linkedin"?"not_planned":"pending",version_match:"exact",receipt_id:null,permalink:null,observed_at:null,updated_at:"2026-12-28T00:00:00Z"})));
 const browser=await chromium.launch({headless:true});
 const css=readFileSync(process.env.VI_DIST_CSS??"/tmp/vi-dist.css","utf8");
 try{for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:850}});
  const html=renderToStaticMarkup(<VideoChecklistMatrix items={items} admin={true} importEnabled={false} summary={{total:2,ready:2,review:0,held:0}}/>);
  await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main style="padding:12px;max-width:100%">'+html+'</main></body></html>');
  assert.equal(await page.locator("tbody tr").count(),2);
  assert.equal(await page.locator("tbody td").count(),20);
  assert.equal(await page.getByRole("button",{name:/Facebook · Informado/}).count(),2);
  assert.equal(await page.getByRole("button",{name:/YouTube · Publicado/}).count(),2);
  assert.equal(await page.getByRole("button",{name:/LinkedIn · Não previsto/}).count(),2);
  assert.equal(await page.locator("form").count(),0);
  assert.equal(await page.getByRole("textbox",{name:"Buscar vídeo"}).count(),1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
  await page.close();
 }}finally{await browser.close()}
});

import {build} from "esbuild";
test("interactive hold controls: ready, suspended, release gate, direction scope and responsive layout",async()=>{
 const ready:VideoChecklistItem={edition_key:"fixture-ready",topic_key:"fixture-ready",recorded_on:"2026-01-01",locale:"pt",version:"fixture",production_state:"ready",media_sha256:"a".repeat(64),network:"facebook",account_key:"fixture-fb",slot_at:null,evidence_state:"confirmed",version_match:"exact",receipt_id:"fixture-receipt",permalink:null,observed_at:null,updated_at:"2026-01-01T00:00:00Z",hold:null};
 const held:VideoChecklistItem={...ready,edition_key:"fixture-held",topic_key:"fixture-held",production_state:"held",hold:{hold_id:"9223372036854775807",reason:"license_unverified",reference:"fixture-license",version:ready.version,sha:ready.media_sha256!,recorded_at:"2026-01-01T00:00:00Z"}};
 // Browser fixture uses the real matrix and real fields, but intercepts submit locally.
 // No Next server action or external service is invoked.
 const harness=await build({stdin:{contents:`import React from "react";
 import {createRoot} from "react-dom/client";
 import {VideoChecklistMatrix} from "./src/publisher/editorial/VideoChecklistMatrix";
 import {VideoHoldFields,VideoHoldNotice} from "./src/publisher/editorial/VideoHoldFields";
 import {hasActiveVideoHold} from "./src/publisher/editorial/videoChecklistModel";
 const fixtures=${JSON.stringify([ready,held])};
 const params=new URLSearchParams(location.search);
 const admin=params.get("admin")!=="0",gate=params.get("gate")==="1";
 createRoot(document.getElementById("root")!).render(<VideoChecklistMatrix items={admin?fixtures:fixtures.slice(0,1)} admin={admin} importEnabled={gate} renderHold={edition=><><VideoHoldNotice edition={edition} releaseEnabled={gate}/>{(!hasActiveVideoHold(edition)||gate)&&<form onSubmit={e=>{e.preventDefault();document.body.dataset.payload=JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));}}><VideoHoldFields edition={edition} release={hasActiveVideoHold(edition)}/><button type="submit">Registrar teste</button></form>}</>}/>);`,resolveDir:process.cwd(),loader:"tsx"},bundle:true,write:false,platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'}});
 const css=readFileSync(process.env.VI_DIST_CSS??"/tmp/vi-dist.css","utf8");
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:850}});
   for(const [admin,gate] of [[1,1],[1,0],[0,1]]){
    await page.route("https://fixture.invalid/**",route=>route.fulfill({contentType:"text/html",body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><div id="root" style="padding:12px;max-width:100%"></div></body></html>'}));
    await page.goto("https://fixture.invalid/?admin="+admin+"&gate="+gate);
    await page.addScriptTag({content:harness.outputFiles[0].text});
    await page.getByRole("heading",{name:"Checklist de vídeos e redes"}).waitFor();
    assert.equal(await page.getByRole("button",{name:/Suspender versão/}).count(),admin?1:0);
    assert.equal(await page.getByRole("button",{name:/Ver suspensão/}).count(),admin?1:0);
    if(admin){
     await page.getByRole("button",{name:/Suspender versão/}).click();
     await page.getByLabel("Motivo").selectOption("qa_conflict");
     await page.getByLabel("Referência da evidência").fill("fixture-check");
     await page.getByLabel(/Confirmo a suspensão/).check();
     await page.getByRole("button",{name:"Registrar teste"}).click();
     const payload=JSON.parse(await page.locator("body").getAttribute("data-payload")??"{}");
     assert.equal(payload.holdAction,"video_hold");assert.equal(payload.edition,"fixture-ready");assert.equal(payload.holdId,"");
     await page.getByRole("button",{name:/Ver suspensão/}).click();
     await page.getByText("Suspensão ativa: Licença não verificada").waitFor();
     assert.equal(await page.getByRole("button",{name:"Editar QA"}).count(),0);
     if(gate){
      assert.deepEqual(await page.getByLabel("Motivo").locator("option").evaluateAll(options=>options.map(o=>(o as HTMLOptionElement).value)),["","license_verified"]);
      await page.getByLabel("Motivo").selectOption("license_verified");
      await page.getByLabel("Referência da evidência").fill("fixture-license-proof");
      await page.getByLabel(/Conferi a evidência/).check();
      await page.getByRole("button",{name:"Registrar teste"}).click();
      const released=JSON.parse(await page.locator("body").getAttribute("data-payload")??"{}");
      assert.equal(released.holdAction,"video_release_hold");assert.equal(released.holdId,"9223372036854775807");
     }else{
      await page.getByText(/Liberação indisponível enquanto/).waitFor();
      assert.equal(await page.locator("form").count(),0);
     }
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
    await page.unroute("https://fixture.invalid/**");
   }
   await page.close();
  }
 }finally{await browser.close()}
});
