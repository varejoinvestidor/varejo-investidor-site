import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeStableEliteHistory } from "./mergeStableEliteHistory";
import { loadVerifiedEliteArchive } from "./elitePublicArchive";

test("stable archive wins overlaps even if live report month is numeric",()=>{
  const archive=loadVerifiedEliteArchive();
  const record=archive.completedOperations.find(v=>v.reportMonth==="Outubro/2018")!;
  const overlap={...record,pips:999999,reportMonth:"10/2018"};
  const extra={...record,reportMonth:"Fevereiro/2024",pips:12};
  const result=mergeStableEliteHistory(archive,{monthly:[],completedOperations:[overlap,extra]});
  assert.equal(result.monthly.length,56);
  assert.equal(result.completedOperations.length,archive.completedOperations.length+1);
  assert.ok(!result.completedOperations.some(v=>v.pips===999999));
  assert.ok(result.completedOperations.includes(extra));
});
