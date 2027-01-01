import test from "node:test";
import assert from "node:assert/strict";
import {renderCatalog,normalizeCatalogQuery,validCatalogRow} from "../src/elite/research/catalog.mjs";
import {EDITION_LOCALES,sampleEdition} from "../src/elite/research/edition.mjs";
import {PUBLICATION_COPY} from "../public/elite-research-assets/copy.mjs";
test("catalog: 24 languages, safe query, real immutable ID only, no imaginary publication",()=>{
 const row=sampleEdition();assert.ok(validCatalogRow(row));
 assert.deepEqual(normalizeCatalogQuery(new URLSearchParams("lang=<script>&kind=other&page=-1")),{lang:"pt",kind:"all",page:1});
 for(const lang of EDITION_LOCALES){
  const c=PUBLICATION_COPY[lang];
  const empty=renderCatalog({rows:[],kind:"all",page:1,lang});
  assert.ok(empty.includes(c[1]));assert.ok(!empty.includes(row.id));
  const offline=renderCatalog({rows:[row],kind:"all",page:1,lang,state:"unavailable"});
  assert.ok(offline.includes(c[2]));assert.ok(!offline.includes(row.id));
  const full=renderCatalog({rows:[row],kind:"week",page:2,lang,hasNext:true});
  assert.ok(full.includes(row.id));assert.ok(full.includes(c[3]));assert.ok(full.includes(c[4]));
  assert.doesNotMatch(full,/marketDates|private ledger|payload/);
 }
});
