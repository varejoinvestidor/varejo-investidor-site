import test from "node:test";
import assert from "node:assert/strict";
import {
  VISIT_IDLE_MS, VISIT_STORAGE_KEY, nextVisit, normalizeVisitUtm,
  readFirstTouchUtm, visitPathGroup, resolveVisitCountry,
} from "../src/analytics/visitPreparation.ts";

const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
function tab() {
  const rows = new Map();
  return {
    rows, getItem: (k) => rows.get(k) ?? null,
    setItem: (k,v) => rows.set(k,v),
    removeItem: (k) => rows.delete(k),
  };
}

test("no opt-in, DNT or GPC means no ID generation/storage and clears v2 state only",() => {
  const s = tab();
  s.setItem("vi_analytics_sid","legacy");
  for (const privacy of [
    { analyticsOptIn:false }, { analyticsOptIn:true, doNotTrack:"1" },
    { analyticsOptIn:true, doNotTrack:" YES " }, { analyticsOptIn:true, globalPrivacyControl:true },
  ]) {
    s.setItem(VISIT_STORAGE_KEY,"old");
    assert.equal(nextVisit({privacy,storage:s,now:1,newUUID(){ throw new Error("must not call"); }}),null);
    assert.equal(s.getItem(VISIT_STORAGE_KEY),null);
    assert.equal(s.getItem("vi_analytics_sid"),"legacy");
  }
});

test("visit continues across activity, starts fresh at exactly 30min idle and separates tabs",() => {
  const s = tab(), other = tab();
  const use = (storage, now, id) => nextVisit({privacy:{analyticsOptIn:true},storage,now,newUUID:()=>id});
  assert.deepEqual(use(s,100,a),{id:a,started:true});
  assert.deepEqual(use(s,100+VISIT_IDLE_MS-1,b),{id:a,started:false});
  assert.deepEqual(use(s,100+2*VISIT_IDLE_MS-1,b),{id:b,started:true});
  assert.deepEqual(use(other,100+2*VISIT_IDLE_MS-1,a),{id:a,started:true});
  assert.deepEqual(use(s,1,a),{id:a,started:true}); // browser clock moved back
  s.setItem(VISIT_STORAGE_KEY,"not-json");
  assert.deepEqual(use(s,99,b),{id:b,started:true});
  assert.equal(use(null,100,b),null);
  const disabled = { ...tab(), setItem(){ throw new Error("Quota"); } };
  assert.equal(use(disabled,100,b),null);
  assert.equal(use(tab(),100,"legacy"),null);
});

test("UTM allowlists reject arbitrary names, emails, phones, duplicate keys and whole URLs",() => {
  assert.deepEqual(readFirstTouchUtm("?utm_source=FB&utm_medium=Paid-Social&utm_campaign=alpha&x=mail@example.com"),{source:"facebook",medium:"paid_social",campaign:null});
  assert.deepEqual(readFirstTouchUtm("?utm_source=facebook&utm_source=threads&utm_medium=user%40example.com&utm_term=5511999999999"),{source:null,medium:null,campaign:null});
  assert.deepEqual(normalizeVisitUtm({source:"https://site.test/foo",medium:"+55 11 9999-9999",campaign:"joao_da_silva"}),{source:null,medium:null,campaign:null});
  assert.deepEqual(normalizeVisitUtm({source:"twitter",medium:"social",campaign:"MerCado"},new Set(["mercado"])),{source:"x",medium:"social",campaign:"mercado"});
  assert.deepEqual(readFirstTouchUtm("?utm_source=facebook&data="+ "x".repeat(1100)),{source:null,medium:null,campaign:null});
});

test("route families discard IDs, slugs, full query and fragment; never record admin/auth URLs",() => {
  assert.equal(visitPathGroup("/pt/artigos/pessoa-email?utm_campaign=9999999#x"),"/artigos");
  assert.equal(visitPathGroup("/uk"),"/");
  assert.equal(visitPathGroup("/login?email=a@b.co"),null);
  for (const p of ["/admin","/pt/admin/analitica","//example.com","/api/analytics/event","/artigos\\a","/%61rtigos","/pt//private"]) {
    assert.equal(visitPathGroup(p),null,p);
  }
});

test("trusted edge precedence, known timezone then explicit region; arbitrary headers, broad timezone and bare language ignored",() => {
  assert.deepEqual(resolveVisitCountry({trustedCdnCountry:"PT",timezone:"America/Sao_Paulo",locale:"en-US"}),{countryCode:"PT",countrySource:"cdn"});
  assert.deepEqual(resolveVisitCountry({trustedCdnCountry:"XX",timezone:"Asia/Karachi",locale:"pt-PT"}),{countryCode:"PK",countrySource:"timezone"});
  assert.deepEqual(resolveVisitCountry({timezone:"Asia/NotKnown",locale:"zh-Hant-TW"}),{countryCode:"TW",countrySource:"locale"});
  assert.deepEqual(resolveVisitCountry({headers:{"x-country-code":"US"},timezone:"Europe/Athens",locale:"pt"}),{countryCode:null,countrySource:"unknown"});
  assert.deepEqual(resolveVisitCountry({timezone:"Asia/Tokyo-fake",locale:"ar-ZZ"}),{countryCode:null,countrySource:"unknown"});
});

