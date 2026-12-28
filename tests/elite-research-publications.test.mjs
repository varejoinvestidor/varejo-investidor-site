import test from "node:test";
import assert from "node:assert/strict";
import {EDITION_LOCALES,editionLocale,sampleEdition,validEdition,exactDecimal,renderEdition} from "../src/elite/research/edition.mjs";
import {EDITION_COPY} from "../src/elite/research/editionCopy.mjs";
test("24 complete locales, all sample pages retain same immutable counts and explicit fictional notice",()=>{
 assert.equal(EDITION_LOCALES.length,24);assert.deepEqual(Object.keys(EDITION_COPY),EDITION_LOCALES);
 for(const lang of EDITION_LOCALES){
  const c=EDITION_COPY[lang];assert.equal(c.length,25);assert.ok(c.every(x=>x.trim().length>0));
  const doc=renderEdition(sampleEdition(),lang,{sample:true});
  assert.ok(doc.includes(c[1]));assert.ok(doc.includes(c[22]));assert.ok(doc.includes(c[16]));
  const languageNav=doc.match(/<nav[^>]*class="languages".*?<\/nav>/)?.[0];assert.ok(languageNav);
  assert.equal((languageNav.match(/aria-current="page"/g)||[]).length,1);
  assert.equal((languageNav.match(/href="\/elite-research-edition\/preview\?lang=/g)||[]).length,24);
  assert.equal(doc.includes('dir="rtl"'),["ar","fa","ur","he"].includes(lang));
  assert.ok(!doc.includes("wa.me"));
 }
});
test("exact decimal formatting retains precision beyond JS safe integer",()=>{
 assert.equal(exactDecimal("12345678901234567890.12345678","en",true),"+12,345,678,901,234,567,890.12345678");
 assert.equal(exactDecimal("-0.00000001","pt"),"-0,00000001");
 assert.equal(exactDecimal("12.50000000","pt"),"12,5");
 assert.equal(exactDecimal(null,"en"),"—");
 assert.throws(()=>exactDecimal("NaN","en"));
});
test("untrusted payload fails closed on mismatched counts, percent sums and invalid units",()=>{
 let e=sampleEdition();assert.ok(validEdition(e));
 e.payload.eligible++;assert.equal(validEdition(e),false);
 e=sampleEdition();e.payload.groups[1].total="1.2";assert.equal(validEdition(e),false);
 e=sampleEdition();e.payload.groups[2].unit="pip";assert.equal(validEdition(e),false);
 e=sampleEdition();e.payload.dates[0].day="2026-12-30";assert.equal(validEdition(e),false);
 e=sampleEdition();e.payload.groups[0].wins--;assert.equal(validEdition(e),false);
});
test("public renderer escapes labels, uses version URI; WhatsApp only on production domain",()=>{
 const e=sampleEdition();e.payload.groups[2].instrument='<img src=x onerror="alert(1)">';
 const doc=renderEdition(e,"en",{latestId:"00000000-0000-4000-8000-000000000002",shareOrigin:"https://www.varejoinvestidor.com"});
 assert.ok(doc.includes("&lt;img"));assert.ok(!doc.includes('<img src=x'));
 assert.ok(doc.includes("wa.me/?text="));assert.ok(doc.includes("00000000-0000-4000-8000-000000000002?lang=en"));
 assert.ok(!renderEdition(e,"en",{shareOrigin:"https://example.com"}).includes("wa.me"));
 assert.equal(editionLocale("<script>"),"pt");
});
test("explicitly certified zero is representable, missing evidence is not silently rendered as edition",()=>{
 const e=sampleEdition();e.payload={schemaVersion:1,eligible:0,groups:[],dates:[]};
 assert.ok(validEdition(e));assert.ok(renderEdition(e,"pt").includes(EDITION_COPY.pt[20]));
 assert.throws(()=>renderEdition({...e,payload:null},"pt"));
});

test("market filter uses certified market-date counts and cannot mix units",()=>{
 const e=sampleEdition();assert.equal(validEdition(e),true);
 const doc=renderEdition(e,"en",{sample:true,market:"forex"});
 const kpis=doc.match(/<section class="kpis">.*?<\/section>/)[0];
 assert.match(kpis,/<strong class="">8<\/strong>/);
 assert.doesNotMatch(doc.match(/<tbody>.*?<\/tbody>/)[0],/Equities|US500/);
 const e2=sampleEdition();e2.payload.marketDates[0].count++;assert.equal(validEdition(e2),false);
 const bad=sampleEdition();bad.end_on="2026-12-21";assert.equal(validEdition(bad),false);
});
