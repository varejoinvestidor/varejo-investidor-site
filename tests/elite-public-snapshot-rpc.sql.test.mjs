import {PGlite} from "@electric-sql/pglite";import {test} from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
test("snapshot RPC internal only and excludes non-public operations",async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
   create table elite_operations(id int,asset text,direction text,status text,signal_tier text,result_pips numeric,result_label text,report_month text,traded_on date,updated_label text,sort_order int,show_public boolean,signal_number int,entry_price numeric,take_price numeric,stop_price numeric,close_outcome text,updated_at timestamptz);
   create table elite_monthly_reports(id int,year int,month_index int,month_label text,signals int,pips numeric,result_label text,status_label text,assets text[]);
   grant select on elite_operations,elite_monthly_reports to service_role;
   insert into elite_operations(id,show_public,sort_order,signal_number,take_price,stop_price) values(1,true,2,10,120,90),(2,false,1,11,999,777),(3,true,1,12,121,91);
   insert into elite_monthly_reports values(1,2026,11,'Dezembro',2,5,'+5 pips','Finalizado',array['XAU/USD']);`);
  await db.exec(readFileSync(new URL("../reports/elite-public-snapshot-rpc-review.sql",import.meta.url),"utf8"));
  await db.exec("set role anon");await assert.rejects(db.query("select read_elite_public_snapshot_v1()"));
  await db.exec("reset role;set role authenticated");await assert.rejects(db.query("select read_elite_public_snapshot_v1()"));
  await db.exec("reset role;set role service_role");
  const result=(await db.query("select read_elite_public_snapshot_v1() snapshot")).rows[0].snapshot;
  assert.deepEqual(result.operations.map(r=>r.signal_number),[12,10]);assert.equal(result.monthly.length,1);
 }finally{await db.close()}
});
