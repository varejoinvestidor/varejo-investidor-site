import {test} from "node:test";import assert from "node:assert/strict";
import {buildEliteReportPageData,pageClosedOperations,parseClosedFilters,ALL_CLOSED_FILTERS} from "../src/elite/eliteReportPageData";
import type {ElitePublicData} from "../src/elite/publicEliteSnapshot";
import type {HubOperation} from "../src/elite/mapToHub";
import {projectEliteResearch} from "../src/elite/reportPreview.mjs";
const row=(i:number):HubOperation=>({signalNumber:i+1,asset:i%2?"EUR/USD":"XAU/USD",direction:i%2?"Venda":"Compra",status:"closed",signalTier:"elite",pips:i+1,result:"pips",date:"2026-12-01",updatedAt:"",reportMonth:"Dezembro/2026",entryPrice:100,takePrice:999,stopPrice:777,takePips:55,stopPips:10});
const data:ElitePublicData={source:{state:"current",confirmedAt:"2026-12-26T12:00:00Z"},monthly:[{year:2026,month:"Dezembro",monthIndex:11,signals:23,result:"+276 pips",pips:276,status:"Finalizado",assets:["EUR/USD","XAU/USD"]}],completedOperations:Array.from({length:23},(_,i)=>row(i)),stats:{totalSignals:23,totalPips:276,winRate:"100%",closedCount:23},activeOperations:[]};
test("compact payload preserves full aggregate/projected reports, only nine closed rows",()=>{
 const p=buildEliteReportPageData(data);
 assert.equal(p.completedOperations.length,0);assert.equal(p.overview.closed.slice.length,9);assert.equal(p.overview.closed.total,23);
 assert.equal(p.overview.closed.totalPages,3);assert.equal(p.overview.yearOperationPips[2026],276);
 assert.equal(p.assetCounts?.["XAU/USD"],12);assert.deepEqual(p.overview.projection,projectEliteResearch(data));
 assert.equal(p.overview.closed.slice[0].signalNumber,23);assert.equal(p.overview.closed.slice[0].takePrice,null);
 assert.ok(JSON.stringify(p).length<JSON.stringify(data).length);
});
test("all pages and filters exact, no reserved prices",()=>{
 const pages=[1,2,3].flatMap(page=>pageClosedOperations(data,ALL_CLOSED_FILTERS,page).slice);
 assert.equal(new Set(pages.map(r=>r.signalNumber)).size,23);
 assert.ok(pages.every(r=>r.takePrice===null&&r.stopPrice===null));
 const filtered=pageClosedOperations(data,{...ALL_CLOSED_FILTERS,asset:"EUR/USD"},2);
 assert.equal(filtered.total,11);assert.equal(filtered.slice.length,2);
 assert.equal(pageClosedOperations(data,ALL_CLOSED_FILTERS,999).page,3);
 assert.equal(parseClosedFilters(new URLSearchParams("page=0")),null);
 assert.equal(parseClosedFilters(new URLSearchParams("direction=invalid")),null);
 assert.equal(parseClosedFilters(new URLSearchParams("page=1&year=2026"))?.filters.year,"2026");
});
