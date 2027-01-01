import test from "node:test";
import assert from "node:assert/strict";
import {projectEliteResearch} from "../src/elite/reportPreview.mjs";
import {LOCALES, RTL, classify, validateReport, summarize, localPath, calendarKeys, saoPauloMonth} from "../public/elite-research-assets/research.mjs";
import {COPY, EXTRA, AUDIT, PUBLICATION_COPY} from "../public/elite-research-assets/copy.mjs";
const row=(year,monthIndex,signals,result,pips,assets=[])=>({year,monthIndex,signals,result,pips,assets,id:"secret",entryPrice:1,stopPrice:2});
const source={state:"current",confirmedAt:"2026-12-23T15:00:00.000Z"};
const sample={source,monthly:[row(2026,0,72,"+13.113 pips",13113,["EUR/USD","XAU/USD"]),row(2026,2,64,"−604,8 pips",-604.8,["BTC/USD"]),row(2026,8,72,"-618,2 pips; +9,52 pontos em 3 operações de índice",-618.2,["US500"]),row(2026,10,4,"sem resultado",0,["SPY","AAPL","UNKNOWN"])],completedOperations:[{status:"closed",reportMonth:"01/2026",pips:12.5,entryPrice:12,stopPrice:23,secret:"secret"}]};
test("public projection: exact periods and separated explicit units",()=>{
  const d=validateReport(projectEliteResearch(sample));
  assert.deepEqual(d.periods.map(x=>x.key),["2026-01","2026-03","2026-09","2026-11"]);
  assert.equal(d.periods[0].reportedPips,13113);assert.equal(d.periods[1].reportedPips,-604.8);assert.equal(d.periods[2].indexPoints,9.52);assert.equal(d.periods[3].reportedPips,null);
  assert.equal(summarize(d.periods).pips.value,11890);assert.equal(summarize(d.periods).points.value,9.52);
  assert.deepEqual(Object.keys(d.periods[0]),["key","signals","documentedOperations","documentedPips","reportedPips","indexPoints","assets"]);
  assert.equal(d.periods[0].documentedOperations,1);assert.equal(d.periods[0].documentedPips,12.5);assert.equal(d.periods[1].documentedOperations,0);assert.equal(d.periods[1].documentedPips,null);
  assert.doesNotMatch(JSON.stringify(d),/secret|entryPrice|stopPrice|completedOperations/);
});
test("source status is not fabricated; unavailable has no rows",()=>{
  assert.deepEqual(projectEliteResearch({source:{state:"unavailable",confirmedAt:null},monthly:sample.monthly}).periods,[]);
  assert.equal(projectEliteResearch({...sample,source:{state:"archive",confirmedAt:null}}).source.confirmedAt,null);
  assert.throws(()=>projectEliteResearch({...sample,source:{state:"current",confirmedAt:null}}));assert.throws(()=>projectEliteResearch({...sample,monthly:[sample.monthly[0],sample.monthly[0]]}));
});
test("missing is not zero; publication with zero remains zero",()=>{
 assert.equal(summarize([]).pips.value,null);
 assert.equal(summarize([{signals:0,reportedPips:0,indexPoints:null}]).pips.value,0);
 assert.equal(summarize([{signals:0,reportedPips:0,indexPoints:null}]).points.value,null);
});
test("market classes do not manufacture instruments",()=>{
 assert.deepEqual(["EUR/USD","XAU/USD","US500","BTC/USD","SPY","AAPL","UNKNOWN"].map(classify),["forex","commodity","index","crypto","etf","equity","unknown"]);
});
test("all 24 complete dictionaries and four RTL locales; locale formatting and localized tools",()=>{
 assert.equal(LOCALES.length,24);assert.equal(RTL.size,4);
 for(const c of LOCALES){for(const [group,size] of [[COPY.r,30],[COPY.l,6],[COPY.x,25],[EXTRA,13],[AUDIT,3],[PUBLICATION_COPY,7]]){assert.equal(group[c].length,size,c);assert.ok(group[c].every(x=>typeof x==="string"&&x.trim().length))}
 assert.ok(new Intl.NumberFormat(c).format(13113));assert.ok(new Intl.DateTimeFormat(c,{month:"long"}).format(new Date("2026-01-01")));
 assert.equal(localPath(c,"/ferramentas/calculadora-forex"),(c==="pt"?"":c==="tl"?"/fil":"/"+c)+"/ferramentas/calculadora-forex");
 }
});
test("invalid and duplicate API data rejected by browser",()=>{
 const d=projectEliteResearch(sample);assert.throws(()=>validateReport({...d,periods:[d.periods[0],d.periods[0]]}));
 assert.throws(()=>validateReport({...d,source:{state:"current",confirmedAt:null}}));assert.throws(()=>validateReport({...d,periods:[{...d.periods[0],reportedPips:"0"}]}));
});
test("positive grouped labels and decimal points",()=>{
 const d=projectEliteResearch({source,monthly:[row(2026,0,1,"+1.234.567 pips",1234567),row(2026,1,1,"+2731,5 pips",2731.5),row(2026,2,1,"-2.5 pips",-2.5)]});
 assert.deepEqual(d.periods.map(p=>p.reportedPips),[1234567,2731.5,-2.5]);
});
test("render paths for all 24 languages using confirmed response",async()=>{
 const {mount}=await import("../public/elite-research-assets/research.mjs");
 for(const locale of LOCALES){
   const nodes=new Map();const root={documentElement:{dataset:{}},hidden:false,getElementById(id){if(!nodes.has(id))nodes.set(id,{value:"",innerHTML:"",textContent:"",dataset:{}});return nodes.get(id)},querySelectorAll(){return []}};
   const win={location:{href:"https://preview.example/elite-research?lang="+locale},localStorage:{getItem:()=>null,setItem(){}},history:{replaceState(){}},fetch:async(path,opts)=>{ assert.equal(path,"/api/elite/report"); assert.equal(opts.credentials,"same-origin","same-origin protection cookie must be available for authenticated preview"); assert.equal(opts.cache,"no-store"); return {ok:true,json:async()=>projectEliteResearch(sample)}; },setTimeout,clearTimeout,setInterval:()=>1,clearInterval(){}};
   const stop=mount(root,win,{now:()=>new Date("2026-12-28T12:00:00Z")});await new Promise(resolve=>setImmediate(resolve));
   const html=nodes.get("app").innerHTML;
   assert.ok(html.includes(COPY.r[locale][10]),locale);assert.ok(html.includes(COPY.x[locale][8]),locale);assert.ok(html.includes(EXTRA[locale][6]),locale);assert.ok(html.includes(AUDIT[locale][0]),locale);assert.ok(html.includes(AUDIT[locale][1]),locale);assert.ok(html.includes(AUDIT[locale][2]),locale);
   assert.equal(root.documentElement.dir,RTL.has(locale)?"rtl":"ltr");
   assert.match(html,/EUR\/USD/);assert.match(html,/SPY/);assert.doesNotMatch(html,/stopPrice|secret/);stop();
 }
});


test("calendar gaps count as unavailable reports, not zero signals",()=>{
 const d=projectEliteResearch(sample);
 assert.equal(calendarKeys(d.periods,"2026").length,12);
 assert.equal(calendarKeys(d.periods).length,11);
 assert.ok(calendarKeys(d.periods).includes("2026-02"));
 assert.equal(summarize(d.periods).signals.coverage,4);
 assert.equal(summarize(d.periods).docs.coverage,1);
 assert.equal(summarize(d.periods.slice(1)).docs.value,null);
 assert.equal(saoPauloMonth(new Date("2027-01-01T01:30:00Z")),"2026-12");
 assert.equal(saoPauloMonth(new Date("2027-01-01T03:00:00Z")),"2027-01");
});
test("project archives with localized or spaced month keys without inventing records",()=>{
 const data=projectEliteResearch({...sample,completedOperations:[
  {status:"closed",reportMonth:" março / 2026 ",pips:4},
  {status:"closed",reportMonth:"Marco/2026",pips:-1},
  {status:"closed",reportMonth:"03 / 2026",pips:2},
  {status:"closed",reportMonth:"3.0/2026",pips:99},
  {status:"open",reportMonth:"março/2026",pips:90}
 ]});
 assert.equal(data.periods[1].documentedOperations,3);
 assert.equal(data.periods[1].documentedPips,5);
});

test("provisional source state survives through browser validation without rewriting values",()=>{
 const s=projectEliteResearch({...sample,monthly:[{...sample.monthly[0],status:"Provisório (operações)"}]});
 assert.equal(s.periods[0].provisional,true);
 assert.equal(s.periods[0].signals,sample.monthly[0].signals);
 assert.equal(validateReport(s).periods[0].provisional,true);
});
