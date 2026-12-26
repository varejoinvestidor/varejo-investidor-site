import assert from "node:assert/strict";
import test from "node:test";
import {createReportSnapshotStore,withinReportDeadline,snapshotStatus,REPORT_TIMEOUT_MESSAGE} from "../src/partnership/finance/snapshot";
import {summarizeVerifiedCounts} from "../src/partnership/finance/overviewCounts";

test("snapshot requires explicit refresh, deduplicates and retains previously confirmed data on failure",async()=>{
 let t=1_800_000_000_000,calls=0;
 const store=createReportSnapshotStore<number>({now:()=>t,ttlMs:1000,minRefreshMs:100,maxEntries:2});
 const load=async()=>{calls++;return 0;};
 const err=()=> "Fonte indisponível.";
 assert.deepEqual(await store.read("admin-a:BRL",false,load,err),{data:null,observedAt:null,error:null,state:"idle"});
 assert.equal(calls,0);
 const [a,b]=await Promise.all([store.read("admin-a:BRL",true,load,err),store.read("admin-a:BRL",true,load,err)]);
 assert.equal(a.state,"current");assert.deepEqual(a,b);assert.equal(calls,1);
 assert.equal((await store.read("admin-a:BRL",true,load,err)).state,"snapshot");assert.equal(calls,1);
 assert.equal((await store.read("admin-b:BRL",false,load,err)).data,null);
 assert.equal((await store.read("admin-a:test",false,load,err)).data,null);
 t+=101;const failed=await store.read("admin-a:BRL",true,async()=>{calls++;throw Error("private payload");},err);
 assert.equal(failed.data,0);assert.equal(failed.state,"snapshot");assert.equal(failed.error,"Fonte indisponível.");assert.equal(failed.observedAt,a.observedAt);assert.match(snapshotStatus(failed,"Vendas"),/Última atualização falhou/);
 t+=1000;assert.equal((await store.read("admin-a:BRL",false,load,err)).data,null);
});
test("overall deadline rejects and aborts a hanging reader",async()=>{
 let observed=false;
 await assert.rejects(withinReportDeadline(signal=>new Promise(()=>{signal.addEventListener("abort",()=>{observed=true;});}),5),{message:REPORT_TIMEOUT_MESSAGE});
 assert.equal(observed,true);
});
test("grouped counts require complete exact coverage; zero only when a successful complete projection is empty",()=>{
 const filters:Record<string,string>[]=[{}, {status:"approved"}, {status:"approved",kit_released:"true"}];
 assert.deepEqual(summarizeVerifiedCounts([{status:"approved",kit_released:true},{status:"pending",kit_released:false}],2,filters),[2,1,1]);
 assert.deepEqual(summarizeVerifiedCounts([],0,filters),[0,0,0]);
 assert.equal(summarizeVerifiedCounts([],null,filters),null);
 assert.equal(summarizeVerifiedCounts([{status:"approved"}],2,filters),null);
 assert.equal(summarizeVerifiedCounts(null,0,filters),null);
});
