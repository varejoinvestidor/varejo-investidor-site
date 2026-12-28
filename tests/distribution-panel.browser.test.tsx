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
