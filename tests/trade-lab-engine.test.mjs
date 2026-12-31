import test from "node:test";
import assert from "node:assert/strict";
import {scenarios,methods,buildCandles,decisionIndex,average,bollinger,fibonacci,ichimoku,pivotPoints,tradeLevels,evaluate} from "../src/lib/tradeLab.ts";
test("84 distinct synthetic scenarios across seven methods, twelve per method",()=>{
  assert.equal(Object.keys(methods).length,7);
  assert.equal(scenarios.length,84);
  for(const key of ["id","title","context","explanation"])assert.equal(new Set(scenarios.map(s=>s[key])).size,84);
  assert.equal(new Set(scenarios.map(s=>JSON.stringify(s.before))).size,84);
  for(const key of Object.keys(methods)){
    const group=scenarios.filter(s=>s.method===key);
    assert.equal(group.length,12);
    for(const direction of ["buy","sell","wait"])assert.equal(group.filter(s=>s.plan===direction).length,4);
    assert.equal(new Set(group.map(s=>JSON.stringify(s.after))).size,12);
  }
  for(const s of scenarios){
    assert.equal(s.before.length,18,s.id);assert.equal(s.after.length,5,s.id);
    const a=buildCandles(s);
    assert.equal(a.length,113);assert.equal(a[decisionIndex].close,s.before.at(-1));assert.equal(a[decisionIndex+1].close,s.after[0]);
    for(const c of a){assert.ok(c.low<=Math.min(c.open,c.close));assert.ok(c.high>=Math.max(c.open,c.close));assert.ok(c.low>0)}
  }
});
test("all indicators match a prefix-only chart at every visible candle, including the decision",()=>{
  for(const s of scenarios){
    const a=buildCandles(s);
    for(let i=90;i<=decisionIndex;i++){
      const b=a.slice(0,i+1);
      assert.deepEqual(ichimoku(a,i),ichimoku(b,i),s.id);assert.equal(average(a,i,21),average(b,i,21));
      assert.deepEqual(bollinger(a,i),bollinger(b,i),s.id);
      assert.deepEqual(fibonacci(a,i,s.fibAnchors),fibonacci(b,i,s.fibAnchors),s.id);
      assert.deepEqual(pivotPoints(a,i),pivotPoints(b,i),s.id);
    }
  }
});
test("Fibonacci reveals only after both completed swing anchors; retracements are correct",()=>{
  for(const s of scenarios.filter(s=>s.method==="fibonacci")){
    const a=buildCandles(s),[start,end]=s.fibAnchors;
    assert.ok(start>=90&&start<end&&end<=decisionIndex);
    assert.equal(fibonacci(a,end-1,s.fibAnchors),null);
    const f=fibonacci(a,end,s.fibAnchors);
    assert.equal(f.from,f.rising?a[start].low:a[start].high);assert.equal(f.to,f.rising?a[end].high:a[end].low);
    assert.deepEqual(f.levels.map(x=>x.ratio),[0,.236,.382,.5,.618,.786,1]);
    assert.equal(f.levels[0].price,f.to);assert.ok(Math.abs(f.levels[6].price-f.from)<1e-9);
    assert.ok(Math.abs(f.levels[4].price-(f.to+(f.from-f.to)*.618))<1e-9);
    assert.deepEqual(fibonacci(a,decisionIndex,s.fibAnchors),f);
  }
});
test("Bollinger is 20 close SMA plus/minus two population standard deviations",()=>{
  const a=Array.from({length:21},(_,i)=>({open:i+1,high:i+1.5,low:i+.5,close:i+1}));
  assert.equal(bollinger(a,18),null);
  const b=bollinger(a,19);assert.equal(b.center,10.5);
  assert.ok(Math.abs(b.deviation-Math.sqrt(33.25))<1e-9);
  assert.ok(Math.abs(b.upper-(10.5+2*Math.sqrt(33.25)))<1e-9);
  assert.ok(Math.abs(b.lower-(10.5-2*Math.sqrt(33.25)))<1e-9);
  assert.equal(bollinger(a,20).center,11.5);
});
test("Pivot Point uses only HLC of the previous completed synthetic session",()=>{
  for(const s of scenarios.filter(s=>s.method==="pivot")){
    const a=buildCandles(s);
    assert.equal(pivotPoints(a,88),null);
    const session=a.slice(72,90),H=Math.max(...session.map(x=>x.high)),L=Math.min(...session.map(x=>x.low)),C=session.at(-1).close,P=(H+L+C)/3;
    assert.deepEqual(pivotPoints(a,decisionIndex),{P,R1:2*P-L,S1:2*P-H,R2:P+(H-L),S2:P-(H-L)});
    const p=pivotPoints(a,89);
    assert.deepEqual(pivotPoints(a,decisionIndex),p);
    assert.deepEqual(pivotPoints(a,112),p);
  }
});
test("both trade directions have correct stops, targets and finite R; observation is no position",()=>{
  for(const s of scenarios){const w=evaluate(s,"wait");assert.equal(w.r,0);assert.equal(w.exit,null);
    for(const dir of ["buy","sell"]){const l=tradeLevels(s,dir);assert.ok(l.risk>0);assert.ok(dir==="buy"?l.stop<l.entry&&l.entry<l.target:l.target<l.entry&&l.entry<l.stop);assert.ok(Number.isFinite(evaluate(s,dir).r));}}
});
test("hypothesis assessment is independent of later result, including examples of aligned losses",()=>{
  for(const s of scenarios){assert.equal(evaluate(s,s.plan).aligned,true);const dir=s.plan==="wait"?"buy":"wait";assert.equal(evaluate(s,dir).aligned,false)}
  for(const key of Object.keys(methods)) {
    const outcomes=scenarios.filter(s=>s.method===key&&s.plan!=="wait").map(s=>evaluate(s,s.plan).outcome);
    assert.ok(outcomes.some(x=>x.startsWith("Stop")),key+" must include a coherent scenario that stops");
    assert.ok(outcomes.some(x=>x==="Alvo"),key+" must include a coherent scenario that reaches target");
  }
});
test("conservative ambiguous candle uses predefined risk",()=>{
  const s=scenarios[0];assert.equal(evaluate(s,"buy").outcome,"Alvo");assert.equal(evaluate(s,"sell").outcome,"Stop");
  const e=s.before.at(-1);const ambiguous={...s,after:[e,e,e,e,e],stop:e-.05,target:e+.05};
  const r=evaluate(ambiguous,"buy");assert.equal(r.outcome,"Stop (ambiguidade intravela)");assert.equal(r.r,-1);
});
