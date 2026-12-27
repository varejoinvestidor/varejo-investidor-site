import assert from "node:assert/strict";
import { test } from "node:test";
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
