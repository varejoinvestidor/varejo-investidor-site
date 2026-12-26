import test from "node:test";
import assert from "node:assert/strict";
import {decimalCents,previousMonth,followerChange,salesPeriod,type NetworkMetric,type SalesMetric} from "../src/partners/onboarding/performance";
import {scenarioCohorts} from "../src/partners/onboarding/eliteCommercial";
const sample:NetworkMetric={network:"x",profile_url:"https://x.com/example",period:"2026-12-01",followers:120,views:null,external_interactions:null,posts:null,qualified_entries:null,review_state:"verified"};
test("growth uses adjacent month and same profile, excludes returned records and does not generate zero",()=>{
 assert.equal(previousMonth("2027-01-01"),"2026-12-01");
 assert.equal(followerChange(sample,[]),null);
 assert.equal(followerChange(sample,[{...sample,period:"2026-11-01",profile_url:"https://x.com/other"}]),null);
 assert.equal(followerChange(sample,[{...sample,period:"2026-10-01"}]),null);
 assert.deepEqual(followerChange(sample,[{...sample,period:"2026-11-01",followers:100,review_state:"reported"}]),{delta:20,percent:20,verified:false});
 assert.equal(followerChange(sample,[{...sample,period:"2026-11-01",review_state:"returned"}]),null);
 assert.deepEqual(followerChange(sample,[{...sample,period:"2026-11-01",followers:0}]),{delta:120,percent:null,verified:true});
});
test("sales split currency and evidence; N/D never turned into zero",()=>{
 const item:SalesMetric={period:"2026-12-01",currency:"BRL",plan:"monthly",initial_sales:2,renewals:1,eligible_base_cents:50000,paid_commission_cents:null,review_state:"verified"};
 const rows=[item,{...item,currency:"USD" as const},{...item,plan:"annual" as const,review_state:"reported" as const,initial_sales:3}];
 assert.deepEqual(salesPeriod(rows,item.period,"BRL","verified"),{initial:2,renewals:1,base:50000,paid:null,plans:1});
 assert.equal(salesPeriod(rows,item.period,"BRL","reported")?.initial,3);
 assert.equal(salesPeriod(rows,"2026-11-01","BRL","verified"),null);
});
test("precise decimal parsing and calculator scenarios",()=>{
 assert.equal(decimalCents(""),null);assert.equal(decimalCents("300,07"),30007);assert.equal(decimalCents("0"),0);assert.throws(()=>decimalCents("-1"));assert.throws(()=>decimalCents("1.000,00"));assert.throws(()=>decimalCents("0.001"));
 let calc=scenarioCohorts(3,10,80,2);
 assert.deepEqual(calc.renewals,[8,6]);assert.equal(calc.annual.total,228);assert.equal(calc.monthly.reduce((a,x)=>a+x.initial+x.renewed,0),calc.annual.total);
 assert.equal(scenarioCohorts(12,10,100,3).annual.renewed,0);
 assert.equal(scenarioCohorts(1,10,80,0).annual.renewed,0);
});
