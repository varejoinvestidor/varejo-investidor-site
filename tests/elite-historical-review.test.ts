import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { historicalCandidateIds, matchHistoricalReview, reviewSources, type HistoricalSource, type ReviewOperation } from "../src/elite/admin/historicalReview";
import { matchOperation, selectOperationPage, operationPageHref } from "../src/elite/admin/operationPaging";

const s=reviewSources[0];
const fixture=(overrides:Partial<ReviewOperation>={}):ReviewOperation=>({
 id:"11111111-1111-4111-8111-111111111111",asset:s.asset,direction:s.direction as ReviewOperation["direction"],
 result_pips:s.pips,signal_number:700,traded_on:s.date,report_month:s.month,status:"closed",show_public:true,close_outcome:"manual",...overrides,
});
test("the 45 source exceptions are exact rows in the checked-in original sheets",()=>{
 assert.equal(reviewSources.length,45);
 assert.equal(new Set(reviewSources.map(x=>x.source+":"+x.local)).size,45);
 assert.deepEqual(Object.fromEntries(["cancelled","missing","contradiction"].map(r=>[r,reviewSources.filter(x=>x.reason===r).length])),{cancelled:3,missing:9,contradiction:33});
 const cache=new Map<string,{trades:{signal:number;tradedOn:string;asset:string;direction:string;pips:number;outcomeLabel:string;statusLabel:string}[];meta:{reportMonth:string}}>();
 for(const original of reviewSources){
  const sheet=cache.get(original.source)??JSON.parse(readFileSync(original.source,"utf8"));cache.set(original.source,sheet);
  assert.equal(sheet.meta.reportMonth,original.month);
  const matches=sheet.trades.filter(t=>t.signal===original.local&&t.tradedOn===original.date&&t.asset===original.asset&&t.direction===original.direction&&t.pips===original.pips&&t.outcomeLabel.trim()===original.outcome&&t.statusLabel.trim()===original.status);
  assert.equal(matches.length,1);
 }
});
test("same month/date/asset/direction with historical rounding only gives a matched record",()=>{
 const r=fixture({result_pips:s.pips+0.5,report_month:"10/2018",asset:s.asset.replace("/","")});
 assert.deepEqual(historicalCandidateIds([r,fixture({id:"no",traded_on:"2018-10-03"})],[s]),[r.id]);
 assert.equal(matchHistoricalReview([r],[s])[0].state,"matched");
 assert.equal(matchHistoricalReview([r],[s])[0].operation?.id,r.id);
});
test("a changed result stays visible, no source result inferred from stored result",()=>{
 const r=fixture({result_pips:s.pips+10});
 assert.equal(matchHistoricalReview([r],[s])[0].state,"changed");
 assert.equal(matchHistoricalReview([r],[s])[0].source.pips,s.pips);
});
test("ambiguity, unrelated dates, and collision never produce a unique edit link",()=>{
 const r=fixture();
 assert.equal(matchHistoricalReview([r,fixture({id:"other"})],[s])[0].state,"ambiguous");
 assert.equal(matchHistoricalReview([fixture({direction:r.direction==="Compra"?"Venda":"Compra"})],[s])[0].state,"not-found");
 assert.equal(matchHistoricalReview([fixture({report_month:"Janeiro/2019"})],[s])[0].state,"not-found");
 const other:HistoricalSource={...s,pips:s.pips+0.1,local:999};
 assert.deepEqual(matchHistoricalReview([r],[s,other]).map(c=>[c.state,c.operation]),[["ambiguous",null],["ambiguous",null]]);
});
test("exact id and number selectors and month-specific unnumbered selectors never fall back to asset substring",()=>{
 const r=fixture();
 const gap=fixture({id:"22222222-2222-4222-8222-222222222222",signal_number:null});
 const another=fixture({signal_number:null,report_month:"Julho/2026",id:"33333333-3333-4333-8333-333333333333"});
 const rows=[r,gap,another,fixture({signal_number:7000,id:"other"})];
 assert.equal(selectOperationPage(rows,"#700",1).page.filteredTotal,1);
 assert.equal(selectOperationPage(rows,"id:"+gap.id,1).selected[0].id,gap.id);
 assert.equal(selectOperationPage(rows,"sem-numero",1).page.filteredTotal,2);
 assert.deepEqual(selectOperationPage(rows,"sem-numero:Julho/2026",1).selected.map(x=>x.id),[another.id]);
 assert.equal(matchOperation(r,"sem-numero"),false);
 assert.equal(matchOperation(gap,"sem-numero:invalido"),false);
 assert.equal(matchOperation(r,"#70"),false);
 assert.match(operationPageHref(1,"#700"),/q=%23700#sinais-salvos$/);
});
