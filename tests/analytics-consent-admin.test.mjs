import test from "node:test";
import assert from "node:assert/strict";
import { readConsentPanel, CONSENT_DISCLOSURE_THRESHOLD } from "../src/analytics/admin/consentPanelData.ts";
import { ANALYTICS_CONTACT_LABEL, ANALYTICS_NOTICE, OFFICIAL_SITE_SUPPORT } from "../src/analytics/analyticsPrivacyNotice.ts";
const now=new Date("2026-12-22T15:00:00.000Z");
const summary=(n=8,pv=n,all=18)=>[{ observed_visits:n,tagged_page_views:pv,all_page_views:all }];
const ok=data=>({data,error:null});
function rpcFixture(results){const calls=[];return {calls,rpc:async(name,args)=>{calls.push({name,args});return results[calls.length-1];}};}

test("Today does not add queries; 7, 14, 30, 60, 90 days run the same one summary + one grouped query",async()=>{
  const f=rpcFixture([]);
  assert.equal((await readConsentPanel("today",f.rpc,now)).state,"period");
  assert.equal(f.calls.length,0);
  for(const days of [7,14,30,60,90]) {
    const q=rpcFixture([ok(summary()),ok({countries:[],locales:[],utms:[],actions:[]})]);
    const r=await readConsentPanel(days+"d",q.rpc,now);
    assert.deepEqual(q.calls.map(x=>x.name),["analytics_visit_summary_v2","analytics_visit_breakdown_v2"]);
    assert.deepEqual(q.calls[0].args,q.calls[1].args);
    assert.equal((new Date(q.calls[0].args.p_to)-new Date(q.calls[0].args.p_from))/86400000,days);
    assert.equal(r.state,"ready");
    assert.deepEqual(r.summary,{visits:8,consentedPageViews:8,allPageViews:18});
  }
});

test("failures and absurd numbers are N/D; small or empty cohorts disclose nothing and cost no second RPC",async()=>{
  const cases=[
    [{error:{code:"PGRST202"},data:null},"unavailable"],
    [ok(summary(8,7,12)),"unavailable"],
    [ok(summary(9,9,8)),"unavailable"],
    [ok(summary(null,0,9)),"suppressed"],
    [ok(summary(CONSENT_DISCLOSURE_THRESHOLD-1)),"suppressed"],
  ];
  for(const [result,state] of cases){
    const f=rpcFixture([result]);
    const r=await readConsentPanel("7d",f.rpc,now);
    assert.equal(r.state,state);assert.equal(r.summary,null);assert.equal(r.breakdown,null);
    assert.equal(f.calls.length,1);
  }
  const y=await readConsentPanel("30d",null,now);assert.equal(y.state,"unavailable");
});

test("breakdown only consumes known/thresholded groups and never includes person IDs",async()=>{
  const f=rpcFixture([ok(summary(9,12,16)),ok({
    countries:[
      {country_code:"PK",provenance:"timezone",observed_visits:"5",visit_id:"never-display"},
      {country_code:null,provenance:"unknown",observed_visits:5},
      {country_code:"BR",provenance:"cdn",observed_visits:4},
      {country_code:"XX",provenance:"locale",observed_visits:8},
      {country_code:"US",provenance:"wrong-source",observed_visits:8},
    ],
    locales:[{locale:"tl",observed_visits:5},{locale:"zz",observed_visits:9},{locale:"ja",observed_visits:4}],
    utms:[
      {utm_source:"facebook",utm_medium:"social",utm_campaign:null,observed_visits:9},
      {utm_source:"bad@person.invalid",utm_medium:null,utm_campaign:null,observed_visits:9},
      {utm_source:"threads",utm_medium:"social",utm_campaign:"contact@example.invalid",observed_visits:9},
    ],
    actions:[
      {action:"artigos_lobo_banner",clicks:14,observed_visits:5},
      {action:"Open private caller https://example.invalid",clicks:8,observed_visits:6},
      {action:"canal_lobo_banner_click",clicks:4,observed_visits:7},
    ],
  })]);
  const r=await readConsentPanel("90d",f.rpc,now);
  assert.deepEqual(r.breakdown,{
    countries:[{code:"PK",provenance:"timezone",visits:5},{code:null,provenance:"unknown",visits:5}],
    locales:[{locale:"tl",visits:5}],
    campaigns:[{source:"facebook",medium:"social",campaign:null,visits:9}],
    actions:[{action:"artigos_lobo_banner",clicks:14,visits:5}],
  });
  assert.equal(JSON.stringify(r).includes("never-display"),false);
});

test("when breakdown fails, valid aggregate summary still renders and no retries occur",async()=>{
  const f=rpcFixture([ok(summary("7","9","10")),{data:null,error:{code:"failure"}}]);
  const r=await readConsentPanel("30d",f.rpc,now);
  assert.equal(f.calls.length,2);assert.equal(r.state,"ready");assert.equal(r.breakdown,null);
  assert.deepEqual(r.summary,{visits:7,consentedPageViews:9,allPageViews:10});
});

test("contact in notice points only to existing public site support and is localized for all 24",()=>{
  assert.equal(OFFICIAL_SITE_SUPPORT,"https://wa.me/5519983393147");
  assert.equal(Object.keys(ANALYTICS_CONTACT_LABEL).length,24);
  assert.deepEqual(Object.keys(ANALYTICS_CONTACT_LABEL).sort(),Object.keys(ANALYTICS_NOTICE).sort());
});
