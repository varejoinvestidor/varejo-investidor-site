import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getChoice,setChoice,optedInVisit,synchronizeChoice } from "../src/analytics/analyticsPreference.ts";
import { preferenceCopy,PREFERENCE_COPY } from "../src/analytics/analyticsPreferenceCopy.ts";
import { ANALYTICS_NOTICE } from "../src/analytics/analyticsPrivacyNotice.ts";
import { CONSENT_COOKIE,CONSENT_ALLOW,CONSENT_VERSION,measurementPath,measurementLocale,validateMeasurementBody } from "../src/analytics/measurementProtocol.ts";
import { POST as setPreference,GET as getPreference } from "../app/api/analytics/preference/route.ts";
import { POST as collect } from "../app/api/analytics/event/route.ts";

const id = "00000000-0000-4000-8000-000000000001";
const mem = () => {
  const rows=new Map();
  return {rows,getItem(k){ return rows.get(k)??null; },setItem(k,v){rows.set(k,v);},removeItem(k){rows.delete(k);}};
};
function request(path,body,headers={},origin="https://vi.local") {
  return new Request("https://vi.local"+path,{
    method:"POST",headers:{"content-type":"application/json",origin,"sec-fetch-site":"same-origin",...headers},
    body:JSON.stringify(body),
  });
}
const validCookie=CONSENT_COOKIE+"="+CONSENT_ALLOW;
const allowedHdrs={cookie:validCookie,"x-vi-measurement":CONSENT_VERSION};

test("24 distinct localizations incl RTL; action keys and route groups are strict",() => {
  assert.equal(Object.keys(PREFERENCE_COPY).length,24);
  assert.deepEqual(Object.keys(PREFERENCE_COPY).sort(),Object.keys(ANALYTICS_NOTICE).sort());
  assert.equal(preferenceCopy("ur-PK").dir,"rtl");
  assert.equal(preferenceCopy("ar").dir,"rtl");
  assert.equal(preferenceCopy("fa").dir,"rtl");
  assert.equal(preferenceCopy("he").dir,"rtl");
  for(const copy of Object.values(PREFERENCE_COPY)) assert.ok(copy[2] && copy[3] && copy[2]!==copy[3]);
  for(const raw of ["/admin","/ur/admin","/pt/private/reports","/hi/conta","/artigos/login","/account","/sinais/member/content","/formacao/elite"]) assert.equal(measurementPath(raw),null,raw);
  assert.equal(measurementPath("/fil/artigos/mercado"),"/artigos");
  assert.equal(measurementPath("/private"),"/private");
  assert.equal(measurementPath("/ms/private"),"/private");
  assert.equal(measurementLocale("/fil/artigos"),"tl");
  assert.equal(measurementLocale("/artigos"),"pt");
  assert.equal(measurementLocale("/ms/private"),"ms");
  assert.equal(measurementLocale("/ms/private/reports"),null);
  for(const locale of Object.keys(PREFERENCE_COPY)) assert.equal(measurementLocale("/"+locale+"/artigos"),locale);
  for(const locale of ["ur-PK","fil","zz","nome@teste.invalid"]) {
    assert.equal(validateMeasurementBody({kind:"page_view",visitId:id,group:"/artigos",locale}),null);
  }
  assert.equal(measurementPath("/ur/forex"),"/mercados");
  assert.equal(measurementPath("/relatorio-elite"),"/sinais");
  assert.equal(measurementPath("/ar/elite-report"),"/sinais");
  assert.equal(measurementLocale("/elite-report"),"en");
  assert.equal(measurementLocale("/elite-report-hi"),"hi");
  assert.equal(measurementLocale("/reporte-elite"),"es");
  assert.equal(measurementPath("/relatorio-elite/admin"),null);
  assert.equal(validateMeasurementBody({kind:"click",visitId:id,group:"/artigos",action:"call:+5521999"}),null);
  assert.equal(validateMeasurementBody({kind:"click",visitId:id,group:"/artigos",action:"artigos_lobo_banner"}).action,"artigos_lobo_banner");
});

test("fresh or declined preference never calls the server gate or generates any visit; server and local models must both allow",async () => {
  const local=mem(),tab=mem();
  let checks=0, generated=0;
  const common={choiceStorage:local,tabStorage:tab,policyVersion:CONSENT_VERSION};
  const c={...common,readSignals:()=>({}),now:()=>100,randomUUID(){generated++;return id;},verifyApprovedServerConsent:async ()=>(++checks,true)};
  assert.equal(await optedInVisit(c),null);
  assert.equal(checks,0);assert.equal(generated,0);assert.equal(tab.rows.size,0);
  setChoice({...common,signals:{},choice:"deny"});
  assert.equal(await optedInVisit(c),null);
  assert.equal(checks,0);assert.equal(generated,0);assert.equal(tab.rows.size,0);
  setChoice({...common,signals:{},choice:"allow"});
  assert.equal(await optedInVisit({...c,verifyApprovedServerConsent:async()=>false}),null);
  assert.equal(generated,0);
  assert.deepEqual(await optedInVisit(c),{id,started:true});
  assert.equal(generated,1);
  assert.equal(await optedInVisit({...c,readSignals:()=>({globalPrivacyControl:true})}),null);
  assert.equal(generated,1);assert.equal(tab.rows.size,0);
  assert.equal(getChoice({...common,signals:{}}).optedIn,false);
});

test("revocation during in-flight verification wins and failed persistence closes this document",async () => {
  const local=mem(),tab=mem();let gen=0;
  const c={choiceStorage:local,tabStorage:tab,policyVersion:CONSENT_VERSION,signals:{}};
  setChoice({...c,choice:"allow"});
  let finish;
  const result=optedInVisit({...c,readSignals:()=>({}),now:()=>200,randomUUID:()=> (++gen,id),
    verifyApprovedServerConsent:()=>new Promise(resolve=>{finish=resolve;}) });
  setChoice({...c,choice:"deny"});finish(true);
  assert.equal(await result,null);assert.equal(gen,0);assert.equal(tab.rows.size,0);
  const original=mem();const block={...original,setItem(k,v){if(String(v).endsWith(":deny")) throw Error("blocked");original.setItem(k,v);},removeItem(){throw Error("blocked");}};
  const tricky={...c,choiceStorage:block};
  assert.equal(setChoice({...tricky,choice:"allow"}).optedIn,true);
  assert.equal(setChoice({...tricky,choice:"deny"}).state,"unavailable");
  assert.equal(synchronizeChoice(tricky).optedIn,false);
});

test("real Next preference handlers: equal allow/deny cookies, origin checks, DNT and GPC",async () => {
  const read=(cookie={},more={})=>getPreference(new Request("https://vi.local/api/analytics/preference",{headers:{...cookie,...more}}));
  assert.equal((await read().json()).allowed,false);
  const allowed=await setPreference(request("/api/analytics/preference",{choice:"allow"}));
  const denied=await setPreference(request("/api/analytics/preference",{choice:"deny"}));
  for (const res of [allowed,denied]) {
    const cookie=res.headers.get("set-cookie");
    assert.match(cookie,/HttpOnly/i);assert.match(cookie,/SameSite=strict/i);
    assert.match(cookie,/Max-Age=7776000/i);assert.match(cookie,/Path=\/api\/analytics/i);
  }
  assert.equal((await allowed.json()).allowed,true);
  assert.equal((await denied.json()).allowed,false);
  assert.equal((await setPreference(request("/api/analytics/preference",{choice:"allow"},{DNT:"1"}))).status,403);
  assert.equal((await setPreference(request("/api/analytics/preference",{choice:"allow"},{"sec-gpc":"1"}))).status,403);
  assert.equal((await setPreference(request("/api/analytics/preference",{choice:"allow"},{},"https://attacker.invalid"))).status,403);
  assert.equal((await read({cookie:validCookie}).json()).allowed,true);
  assert.equal((await read({cookie:validCookie},{"sec-gpc":"1"}).json()).allowed,false);
  assert.equal((await read({cookie:validCookie+"; "+validCookie}).json()).allowed,false);
  const proxyRequest=(origin,host,fetchSite="same-origin")=>new Request("http://localhost:3141/api/analytics/preference",{method:"POST",headers:{"Origin":origin,"Host":host,"Sec-Fetch-Site":fetchSite,"Content-Type":"application/json"},body:JSON.stringify({choice:"allow"})});
  assert.equal((await setPreference(proxyRequest("http://127.0.0.1:3141","127.0.0.1:3141"))).status,200);
  assert.equal((await setPreference(proxyRequest("http://attacker.invalid","127.0.0.1:3141"))).status,403);
  assert.equal((await setPreference(proxyRequest("http://127.0.0.1:3141","127.0.0.1:3141","cross-site"))).status,403);
  const oldEnv=process.env.NODE_ENV;try{
    process.env.NODE_ENV="production";
    assert.equal((await setPreference(proxyRequest("https://www.varejoinvestidor.com","www.varejoinvestidor.com"))).status,200);
    assert.equal((await setPreference(proxyRequest("https://attacker.invalid","attacker.invalid"))).status,403);
    assert.equal((await setPreference(proxyRequest("http://www.varejoinvestidor.com","www.varejoinvestidor.com"))).status,403);
  }finally{if(oldEnv===undefined) delete process.env.NODE_ENV;else process.env.NODE_ENV=oldEnv;}

});

test("real Next measurement handler rejects old/denied/foreign requests; calls only v2 exact safe RPCs",async () => {
  const nativeFetch=globalThis.fetch, calls=[];
  process.env.NEXT_PUBLIC_SUPABASE_URL="https://analytics-tests.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY="synthetic";
  process.env.SUPABASE_SERVICE_ROLE_KEY="synthetic-service";
  globalThis.fetch=async (url,opts) => {
    const u=new URL(typeof url==="string"?url:url.url);
    assert.equal(u.origin,"https://analytics-tests.invalid");
    calls.push([u.pathname,JSON.parse(opts.body)]);
    return new Response(null,{status:204});
  };
  try {
    const visit={kind:"page_view",visitId:id,group:"/artigos",locale:"ur",timezone:"Asia/Karachi",
      source:"FB",medium:"social",campaign:"artigos",referrer:"https://site.invalid/secret",sessionId:"historical-id",email:"x@example.invalid"};
    const endpoint="/api/analytics/event";
    assert.equal((await collect(request(endpoint,visit))).status,204);
    assert.equal((await collect(request(endpoint,visit,{cookie:validCookie}))).status,204);
    assert.equal((await collect(request(endpoint,visit,{...allowedHdrs,"sec-gpc":"1"}))).status,204);
    assert.equal((await collect(request(endpoint,visit,allowedHdrs,"https://attacker.invalid"))).status,204);
    assert.equal(calls.length,0);
    assert.equal((await collect(request(endpoint,{...visit,group:"/admin?a=contact"},allowedHdrs))).status,400);
    assert.equal((await collect(request(endpoint,{...visit,referrer:"x".repeat(10_000)},allowedHdrs))).status,413);
    assert.equal(calls.length,0);
    assert.equal((await collect(request(endpoint,visit,allowedHdrs))).status,204);
    assert.equal((await collect(request(endpoint,{kind:"click",visitId:id,group:"/artigos",action:"artigos_lobo_banner"},allowedHdrs))).status,204);
    assert.deepEqual(calls,[
      ["/rest/v1/rpc/record_site_analytics_visit_v2",{p_visit_id:id,p_path_group:"/artigos",p_country_code:"PK",p_country_source:"timezone",p_utm_source:"facebook",p_utm_medium:"social",p_utm_campaign:"artigos",p_locale:"ur"}],
      ["/rest/v1/rpc/record_site_analytics_action_v2",{p_visit_id:id,p_path_group:"/artigos",p_action:"artigos_lobo_banner"}],
    ]);
  } finally {
    globalThis.fetch=nativeFetch;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL; delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  }
});



 test("encoded non-Latin article slugs map only to fixed aggregate groups",()=>{
  for(const [lang,slug] of [["ja","投資の基本"],["ar","الاستثمار"],["hi","निवेश"],["uk","інвестиції"],["zh","资产"]]){const path=`/${lang}/artigos/${encodeURIComponent(slug)}`;assert.equal(measurementPath(path),"/artigos");assert.equal(measurementLocale(path),lang);}
  for(const path of ["/ja/artigos/%2Fprivate","/ja/artigos/%252Fprivate","/ja/artigos/%2E%2E","/ja/artigos/%3Fsecret","/ja/artigos/%6cogin","/ja/%61rtigos/123","/ja/artigos/%E0%A4%A"])assert.equal(measurementPath(path),null,path);
 });


test("measurement preferences remain voluntarily accessible without an overlay", () => {
  const source = readFileSync(new URL("../src/analytics/AnalyticsPreferencePanel.tsx", import.meta.url), "utf8");
  assert.match(source, /id="analytics-preferences"/);
  assert.equal((source.match(/<aside\b/g) ?? []).length, 1);
  assert.doesNotMatch(source, /className="[^"]*\b(fixed|sticky)\b/);
  assert.doesNotMatch(source, /<details\s+open(?:=|\s|>)/);
  assert.match(source, /<summary[^>]*>\s*\{noticeTitle\}/);
  assert.match(source, /save\("allow"\)/);
  assert.match(source, /save\("deny"\)/);
  assert.match(source, /<VideoPrivacyPreferences language=\{lang\}/);
  assert.match(source, /if \(!publicPage\) return null/);
});
