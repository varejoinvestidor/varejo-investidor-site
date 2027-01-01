import test from "node:test";
import assert from "node:assert/strict";
import {periodBounds,validDate,saoPauloToday,validateFact,sameOperationVersion,summarizeVerified} from "../src/elite/research/periods.mjs";
const day="2026-12-23";
const input={market:"forex",venue:"",closed_on:day,value:"-12,5",unit:"pip",currency:"",source_kind:"broker_statement",evidence_ref:"Statement A"};
test("verified civil date, timezone, leap year and Monday-Sunday boundary",()=>{
 assert.equal(saoPauloToday(new Date("2026-12-24T01:00:00Z")),day);assert.equal(validDate("2026-02-29"),false);assert.equal(validDate("2024-02-29"),true);
 assert.deepEqual(periodBounds("day",day),{from:day,to:day});
 assert.deepEqual(periodBounds("week","2027-01-01"),{from:"2026-12-28",to:"2027-01-03"});
 assert.deepEqual(periodBounds("week","2026-12-27"),{from:"2026-12-21",to:"2026-12-27"});
 assert.deepEqual(periodBounds("month","2024-02-20"),{from:"2024-02-01",to:"2024-02-29"});
 assert.throws(()=>periodBounds("day","2026-02-31"));
});
test("explicit result, evidence, venue, compatible units, not future",()=>{
 const good=validateFact(input,day);assert.equal(good.ok,true);assert.equal(good.value.value,"-12.5");
 for(const v of [{value:""},{value:"NaN"},{value:"1.123456789"},{value:"1e3"},{closed_on:"2026-12-24"},{closed_on:"2026-02-31"},{closed_on:""},{evidence_ref:" "},{market:"etf"},{market:"crypto",unit:"pip"},{unit:"index_point"},{unit:"money",currency:""},{currency:"USD"}]){
  assert.equal(validateFact({...input,...v},day).ok,false,JSON.stringify(v));
 }
 assert.equal(validateFact({...input,market:"etf",venue:"NYSE Arca",unit:"percent"},day).ok,true);
 assert.equal(validateFact({...input,market:"equity",venue:"NASDAQ",unit:"money",currency:"usd"},day).ok,true);
});
test("timestamp comparisons preserve microseconds and equivalent offsets",()=>{
 assert.equal(sameOperationVersion("2026-12-23T15:00:00.123456Z","2026-12-23T12:00:00.123456-03:00"),true);
 assert.equal(sameOperationVersion("2026-12-23T15:00:00.123456Z","2026-12-23T15:00:00.123457Z"),false);
 assert.equal(sameOperationVersion(null,null),false);
});
const version="2026-12-23T15:00:00.123456Z";
const fact=(id,market,unit,value,asset="EUR/USD",extra={})=>({operation_id:id,market,unit,value,asset,closed_on:day,operation_version:version,operation:{status:"closed",show_public:true,updated_at:version,asset},...extra});
test("exact arithmetic, percent not summed, points per instrument, money separate currency",()=>{
 const r=summarizeVerified([fact("1","forex","pip","0.1"),fact("2","forex","pip","0.2"),fact("3","forex","pip","-0.00000001"),fact("4","index","index_point","12","US500"),fact("5","index","index_point","20","US30"),fact("6","etf","percent","4","QQQ",{venue:"NASDAQ"}),fact("7","etf","percent","-1","SPY",{venue:"NYSE Arca"}),fact("8","equity","money","10","AAPL",{currency:"USD"}),fact("9","equity","money","10","AAPL",{currency:"BRL"})],periodBounds("day",day));
 assert.equal(r.coverage,"unverified");assert.equal(r.eligible,9);assert.equal(r.groups.length,6);
 assert.equal(r.groups.find(g=>g.unit==="pip").total,"0.29999999");assert.equal(r.groups.find(g=>g.unit==="percent").total,null);
 assert.equal(r.groups.find(g=>g.unit==="percent").min,"-1.0");
});
test("stale, private, open, out of date, invalid and duplicates are excluded",()=>{
 const op={status:"closed",show_public:true,updated_at:version,asset:"EUR/USD"};
 const r=summarizeVerified([fact("1","forex","pip","10"),fact("1","forex","pip","10"),fact("2","forex","pip","30","EUR/USD",{operation:{...op,updated_at:"2026-12-23T15:00:00.123457Z"}}),fact("3","forex","pip","30","EUR/USD",{operation:{...op,show_public:false}}),fact("4","forex","pip","30","EUR/USD",{operation:{...op,status:"active"}}),fact("5","forex","pip","30","EUR/USD",{closed_on:"2026-12-22"}),fact("6","crypto","pip","30")],periodBounds("day",day));
 assert.deepEqual([r.eligible,r.duplicates,r.stale,r.privateRows,r.invalid],[1,1,2,1,2]);assert.equal(r.groups[0].total,"10.0");
});
test("no evidence never becomes zero profits or complete coverage",()=>{
 const r=summarizeVerified([],periodBounds("day",day));assert.equal(r.coverage,"unverified");assert.deepEqual(r.groups,[]);assert.equal(r.eligible,0);
});
