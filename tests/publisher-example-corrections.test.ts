import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateReadingTimeMinutes } from "../src/publisher/public/tiptapPlainText";
import { slugifyTitle } from "../src/publisher/articles/slug";
import {
  exampleCurrencyWarning, parseExampleCorrectionManifest, planExamplePatch,
  type ExamplePatch, type ExampleRow,
} from "../src/publisher/translation/publishedExampleCorrections";

const TH = "11111111-1111-4111-8111-111111111111";
const GROUP = "22222222-2222-4222-8222-222222222222";
const link = "https://whatsapp.com/channel/official";
const para = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const linked = (text: string) => ({ type: "paragraph", content: [{ type: "text", text, marks: [{type:"link", attrs:{href:link}}] }] });
const table = (value: string) => ({ type:"table", content:[{type:"tableRow",content:[{type:"tableCell",content:[para(value)]}]}] });
const example = para("สมมติว่าลงทุน 5,000 BRL และถือสัดส่วน 40%");
const banner = { type:"publisherInlineBanner", attrs:{data:{href:link,image:"/banners/art.webp",alt:"คู่มือ"}} };
const sourced = para("BNP reports 5,000 BRL as historical data");
const long = para("ตัวอย่างการบริหารพอร์ตและตรวจสอบสัดส่วนก่อนตัดสินใจ ".repeat(280));
const make = (): ExampleRow => ({
  id:TH, language:"th", slug:"rebalance", status:"published", translation_group_id:GROUP, title:"Example",
  author_id:null, updated_at:"2026-12-22T07:00:00.00+00:00",published_at:"2026-12-22T06:00:00.00+00:00",cover_image:"/cover.webp",
  content:{type:"doc",content:[long,banner,linked("ดูคู่มือ"),example,table("12,000 BRL"),sourced,table("unchanged"),table("unchanged"),linked("CTA")]},
});
const patch: ExamplePatch = {
  id:TH, locale:"th", slug:"rebalance", currency:"THB", pathSpace:"non-banner",
  edits:[{path:[1,0], before:"สมมติว่าลงทุน 5,000 BRL และถือสัดส่วน 40%", after:"สมมติว่าลงทุน 5,000 บาท และถือสัดส่วน 40%"},
         {path:[2,0,0,0,0], before:"12,000 BRL", after:"12,000 บาท"}],
};
const pack = (items: unknown) => JSON.stringify({version:1,scope:"hypothetical-currency-only",items});

test("changes only exact text, including table cells, with banner offsets", () => {
  const row=make();
  const expected=make();
  const blocks=expected.content.content as Array<{content?: unknown[]}>;
  blocks[3]=para(patch.edits[0].after);
  blocks[4]=table(patch.edits[1].after);
  const r=planExamplePatch(row,GROUP,parseExampleCorrectionManifest(pack([patch]))[0]);
  assert.equal(r.state,"ready");
  assert.ok(r.minutes>=9);
  assert.deepEqual(r.doc,expected.content);
  assert.deepEqual(row, make());
});
test("exact retry is already applied; never mutates different current text", () => {
  const row=make();
  const r=planExamplePatch(row,GROUP,patch);
  assert.equal(planExamplePatch({...row,content:r.doc},GROUP,patch).state,"already_applied");
  assert.throws(()=>planExamplePatch(row,GROUP,{...patch,edits:[{...patch.edits[0],before:"Removed"}]}),/diverge/);
});
test("blocks a partially applied batch for an article", () => {
  const row=make();
  (row.content.content as unknown[])[3]=para(patch.edits[0].after);
  assert.throws(()=>planExamplePatch(row,GROUP,patch),/parciais/);
});
test("wrong language, id, group, status, slug, date or cover fails closed", () => {
  for (const change of [
    {language:"es"},{id:GROUP},{translation_group_id:TH},{status:"draft"},{slug:"another"},{published_at:null},{cover_image:null},
  ]) assert.throws(()=>planExamplePatch({...make(),...change}, GROUP, patch),/não corresponde/);
});
test("blocks edits of inline banner, its promotional caption and final CTA", () => {
  for (const [path,before] of [[[1,0],"banner"],[[2,0],"ดูคู่มือ"],[[8,0],"CTA"]] as [number[],string][]) {
    assert.throws(()=>planExamplePatch(make(),GROUP,{...patch,pathSpace:"published",
      edits:[{path,before,after:"Fake"}]}),/protegido|CTA/);
  }
});
test("requires all three tables, CTA, cover, banner and nine minutes", () => {
  for (const drop of [0,1,4,8]) {
    const row=make();
    (row.content.content as unknown[]).splice(drop,1);
    assert.throws(()=>planExamplePatch(row,GROUP,patch));
  }
});
test("manifest rejects duplicate IDs/paths, shape, oversized input, new markup, new links, changing percent", () => {
  assert.throws(()=>parseExampleCorrectionManifest(pack([patch,patch])));
  assert.throws(()=>parseExampleCorrectionManifest(pack([{...patch,edits:[patch.edits[0],patch.edits[0]]}])));
  assert.throws(()=>parseExampleCorrectionManifest(pack([{...patch,id:null}])));
  assert.throws(()=>parseExampleCorrectionManifest(" ".repeat(160_001)));
  for(const after of ["<script>", "https://example.com", "สมมติ 100 บาท และ 60%"]) {
    assert.throws(()=>parseExampleCorrectionManifest(pack([{...patch,edits:[{...patch.edits[0],after}]}])));
  }
});
test("future policy warns only for hypothetical examples, not sourced BRL numbers", () => {
  assert.equal(exampleCurrencyWarning("th",{kind:"sourced",currency:"BRL"}),null);
  assert.equal(exampleCurrencyWarning("pt",{kind:"hypothetical",currency:"BRL"}),null);
  assert.equal(exampleCurrencyWarning("es",{kind:"hypothetical",currency:"EUR"}),null);
  assert.match(exampleCurrencyWarning("en",{kind:"hypothetical",currency:"EUR"})??"",/USD/);
  assert.throws(()=>parseExampleCorrectionManifest(pack([{...patch,currency:"BRL"}])));
});

test("accepts exact native AR and HI article slugs generated by the editor", () => {
  const native = [
    { locale: "ar", currency: "SAR", title: "إعادة توازن المحفظة من دون بيع: كيف تستخدم الأموال الجديدة لتصحيح الأوزان؟", slug: "إعادة-توازن-المحفظة-من-دون-بيع-كيف-تستخدم-الأموال-الجديدة-لتصحيح-الأوزان" },
    { locale: "hi", currency: "INR", title: "बिक्री किए बिना पोर्टफोलियो का संतुलन कैसे लौटाएँ", slug: "बिक्री-किए-बिना-पोर्टफोलियो-का-संतुलन-कैसे-लौटाएँ" },
  ] as const;
  for (const item of native) {
    assert.equal(slugifyTitle(item.title), item.slug);
    const parsed = parseExampleCorrectionManifest(pack([{ ...patch, locale:item.locale, currency:item.currency, slug:item.slug }]))[0];
    assert.equal(parsed.slug, item.slug);
    const row = { ...make(), language:item.locale, slug:item.slug };
    assert.equal(planExamplePatch(row, GROUP, parsed).state, "ready");
    assert.throws(() => planExamplePatch({ ...row, slug:item.slug+"-other" }, GROUP, parsed), /não corresponde/);
  }
});
test("requires canonical literal slugs; rejects separators, percent-encoding and invisible characters", () => {
  for (const slug of ["", "Foo", "foo/bar", "foo\\bar", "foo..bar", "foo%2Fbar", "foo?bar", "foo#bar", "foo--bar", "-foo", "foo-", "foo bar", "foo\u200Bbar", "foo\u202Ebar", "foo\nbar", "e\u0301", "a".repeat(221)]) {
    assert.throws(() => parseExampleCorrectionManifest(pack([{ ...patch, slug }])));
  }
});

test("v2 maps exact reader blocks to native leaves, preserves marks and metadata, and handles safe retry", () => {
  const row={...make(),excerpt:"Hypothetical BRL"};
  const v2={version:2,scope:"hypothetical-currency-only",items:[{
    id:TH,locale:"th",slug:"rebalance",currency:"THB",
    revision:{title:row.title,publishedAt:row.published_at,updatedAt:row.updated_at},
    readerEdits:[
      {index:0,before:{type:"paragraph",runs:[{text:patch.edits[0].before}]},after:{type:"paragraph",runs:[{text:patch.edits[0].after}]}},
      {index:1,before:{type:"table",headers:[],rows:[["12,000 BRL"]]},after:{type:"table",headers:[],rows:[["12,000 บาท"]]}}
    ],
    excerptEdit:{before:"Hypothetical BRL",after:"Hypothetical THB"}
  }]};
  const item=parseExampleCorrectionManifest(JSON.stringify(v2))[0];
  const r=planExamplePatch(row,GROUP,item);
  assert.equal(r.state,"ready");
  assert.equal(r.excerpt,"Hypothetical THB");
  assert.deepEqual(r.doc,planExamplePatch(make(),GROUP,patch).doc);
  assert.equal(planExamplePatch({...row,content:r.doc,excerpt:r.excerpt,updated_at:"2026-12-23T07:00:00Z"},GROUP,item).state,"already_applied");
  assert.throws(()=>planExamplePatch({...row,updated_at:"2026-12-23T07:00:00Z"},GROUP,item),/Revisão publicada mudou/);
  assert.throws(()=>planExamplePatch({...row,excerpt:"Stale"},GROUP,item),/Resumo original/);
  const duplicate=make();
  (duplicate.content.content as unknown[]).splice(3,0,example);
  assert.throws(()=>planExamplePatch({...duplicate,excerpt:row.excerpt},GROUP,item),/único bloco/);
  assert.throws(()=>planExamplePatch({...row,content:r.doc},GROUP,item),/parciais|parcialmente/);
});

const legacyManifest = (row:ExampleRow, tableCount:number, finalBlock:"table"|"paragraph"|"editorial-paragraph", before="12,000 BRL", after="12,000 บาท") => ({
  version:2,scope:"hypothetical-currency-only",items:[{
    id:row.id,locale:row.language,slug:row.slug,currency:"THB",
    legacyStructure:{tableCount,finalBlock},
    revision:{title:row.title,publishedAt:row.published_at,updatedAt:row.updated_at},
    readerEdits:[{index:1,before:{type:"table",headers:[],rows:[[before]]},after:{type:"table",headers:[],rows:[[after]]}}]
  }]
});

test("legacy v2 can correct a native final table without touching structure and is idempotent",()=>{
  const row=make(), blocks=row.content.content as unknown[];
  blocks.splice(4,1); blocks.pop(); blocks.push(table("12,000 BRL"));
  const raw=legacyManifest(row,3,"table");
  const item=parseExampleCorrectionManifest(JSON.stringify(raw))[0];
  const expected=structuredClone(row.content);
  (expected.content as unknown[])[blocks.length-1]=table("12,000 บาท");
  const result=planExamplePatch(row,GROUP,item);
  assert.equal(result.state,"ready");
  assert.deepEqual(result.doc,expected);
  assert.equal(planExamplePatch({...row,content:result.doc,updated_at:"2026-12-23T07:00:00Z"},GROUP,item).state,"already_applied");
  assert.throws(()=>planExamplePatch(row,GROUP,{...item,legacyStructure:undefined}),/CTA final/);
});

test("legacy v2 preserves extra native tables plus last CTA; normal imports remain strict",()=>{
  for(const count of [4,5,7]){
    const row=make(), blocks=row.content.content as unknown[];
    blocks.splice(7,0,...Array.from({length:count-3},(_,i)=>table("Extra "+i)));
    const item=parseExampleCorrectionManifest(JSON.stringify(legacyManifest(row,count,"paragraph")))[0];
    const result=planExamplePatch(row,GROUP,item);
    const expected=structuredClone(row.content);
    (expected.content as unknown[])[4]=table("12,000 บาท");
    assert.deepEqual(result.doc,expected);
    assert.throws(()=>planExamplePatch(row,GROUP,{...item,legacyStructure:undefined}),/três tabelas/);
    assert.throws(()=>planExamplePatch(row,GROUP,{...item,legacyStructure:{tableCount:3,finalBlock:"paragraph"}}),/estrutura histórica/);
  }
});

test("legacy opt-in requires v2, exact revision, actual count and actual final block",()=>{
  const row=make(), manifest=legacyManifest(row,3,"paragraph");
  for(const bad of [{tableCount:2,finalBlock:"paragraph"},{tableCount:8,finalBlock:"table"},{tableCount:3,finalBlock:"heading"},{tableCount:3.5,finalBlock:"table"},{tableCount:3,finalBlock:"table",other:true}]){
    assert.throws(()=>parseExampleCorrectionManifest(JSON.stringify({...manifest,items:[{...manifest.items[0],legacyStructure:bad}]})),/Estrutura histórica/);
  }
  assert.throws(()=>parseExampleCorrectionManifest(pack([{...patch,legacyStructure:{tableCount:3,finalBlock:"paragraph"}}])),/versão 2/);
  const item=parseExampleCorrectionManifest(JSON.stringify(manifest))[0];
  assert.throws(()=>planExamplePatch({...row,updated_at:"2026-12-23T07:00:00Z"},GROUP,item),/Revisão publicada mudou/);
  assert.throws(()=>planExamplePatch(row,GROUP,{...item,legacyStructure:{tableCount:3,finalBlock:"table"}}),/estrutura histórica/);
  assert.throws(()=>planExamplePatch(row,GROUP,{...item,revision:undefined}),/estrutura histórica/);
});

test("legacy final linked cell and last CTA remain protected",()=>{
  const row=make(), blocks=row.content.content as unknown[];
  blocks.splice(4,1); blocks.pop();
  blocks.push({type:"table",content:[{type:"tableRow",content:[{type:"tableCell",content:[linked("12,000 BRL")]}]}]});
  const item=parseExampleCorrectionManifest(JSON.stringify(legacyManifest(row,3,"table")))[0];
  assert.throws(()=>planExamplePatch(row,GROUP,item),/inclui link/);
  const linkedRow=make();
  const m=legacyManifest(linkedRow,3,"paragraph");
  m.items[0].readerEdits=[{index:8,before:{type:"paragraph",runs:[{text:"CTA",href:link}]},after:{type:"paragraph",runs:[{text:"Wrong CTA",href:link}]}}] as any;
  assert.throws(()=>planExamplePatch(linkedRow,GROUP,parseExampleCorrectionManifest(JSON.stringify(m))[0]),/inclui link|CTA final/);
});

test("legacy final table counts as editorial reading but the nine-minute minimum remains",()=>{
  const row=make(), blocks=row.content.content as unknown[];
  blocks.splice(4,1); blocks.pop(); blocks.push(table("12,000 BRL")); blocks.shift();
  const item=parseExampleCorrectionManifest(JSON.stringify(legacyManifest(row,3,"table")))[0];
  assert.throws(()=>planExamplePatch(row,GROUP,item),/9 min/);
  const boundary=make(), boundaryBlocks=boundary.content.content as unknown[];
  const before="word ".repeat(45)+"12,000 BRL";
  const after="word ".repeat(45)+"12,000 บาท";
  boundaryBlocks.splice(0,boundaryBlocks.length,para("word ".repeat(1580)),table("A"),table("B"),table(before));
  assert.equal(estimateReadingTimeMinutes({type:"doc",content:boundaryBlocks.slice(0,-1)},"th"),8);
  const boundaryItem=parseExampleCorrectionManifest(JSON.stringify(legacyManifest(boundary,3,"table",before,after)))[0];
  assert.equal(planExamplePatch(boundary,GROUP,boundaryItem).minutes,9);
});

test("legacy plain editorial ending can localize only the exact currency prefixes, not a call to action",()=>{
  const row={...make(),language:"en",slug:"real-case"};
  const blocks=row.content.content as unknown[];
  const before="In a hypothetical case, a household holds R$50,000 and R$ 30,000.";
  const after="In a hypothetical case, a household holds USD 50,000 and USD 30,000.";
  blocks[blocks.length-1]=para(before);
  const m={version:2,scope:"hypothetical-currency-only",items:[{
    id:row.id,locale:"en",slug:row.slug,currency:"USD",
    legacyStructure:{tableCount:3,finalBlock:"editorial-paragraph"},
    revision:{title:row.title,publishedAt:row.published_at,updatedAt:row.updated_at},
    readerEdits:[{index:8,before:{type:"paragraph",runs:[{text:before}]},after:{type:"paragraph",runs:[{text:after}]}}]
  }]};
  const item=parseExampleCorrectionManifest(JSON.stringify(m))[0];
  const result=planExamplePatch(row,GROUP,item);
  assert.deepEqual((result.doc.content as unknown[]).at(-1),para(after));
  assert.equal(planExamplePatch({...row,content:result.doc},GROUP,item).state,"already_applied");
  const malicious=structuredClone(m);
  malicious.items[0].readerEdits[0].after.runs[0].text=after.replace("30,000","80,000");
  assert.throws(()=>planExamplePatch(row,GROUP,parseExampleCorrectionManifest(JSON.stringify(malicious))[0]),/parágrafo final editorial/);
  const commercial=structuredClone(m);
  commercial.items[0].readerEdits[0].before.runs[0].text="Subscribe for R$ 50.";
  commercial.items[0].readerEdits[0].after.runs[0].text="Subscribe for USD 50.";
  blocks[blocks.length-1]=para("Subscribe for R$ 50.");
  assert.throws(()=>planExamplePatch(row,GROUP,parseExampleCorrectionManifest(JSON.stringify(commercial))[0]),/parágrafo final editorial/);
  blocks[blocks.length-1]=linked(before);
  assert.throws(()=>planExamplePatch(row,GROUP,item));
  blocks[blocks.length-1]=para(before);
  assert.throws(()=>planExamplePatch(row,GROUP,{...item,legacyStructure:{tableCount:3,finalBlock:"paragraph"}}),/CTA final/);
});
