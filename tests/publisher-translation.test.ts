import assert from "node:assert/strict";
import { test } from "node:test";
import { slugifyTitle } from "../src/publisher/articles/slug";
import { getPublisherArticlePath } from "../src/publisher/public/paths";
import { translateArticleBatch } from "../src/publisher/translation/tiptapTranslate";
import { translateTexts } from "../src/publisher/translation/mymemory";

test("translated addresses keep their writing system and public links are encoded", () => {
  assert.equal(slugifyTitle("Nível Formiga"), "nivel-formiga");
  assert.equal(slugifyTitle("Polski: Łódź i żółć"), "polski-łodz-i-zołc");
  assert.equal(slugifyTitle("الأسواق المالية"), "الأسواق-المالية");
  assert.equal(slugifyTitle("वित्तीय योजना"), "वित्तीय-योजना");
  assert.equal(slugifyTitle("日本の金融市場"), "日本の金融市場");
  assert.equal(slugifyTitle("한국 시장"), "한국-시장");
  assert.equal(getPublisherArticlePath("ja", "日本の金融市場"), "/ja/artigos/" + encodeURIComponent("日本の金融市場"));
});
test("a configured provider batches and deduplicates metadata and formatted article text", async (t) => {
  const old = process.env.GOOGLE_TRANSLATION_API_KEY;
  process.env.GOOGLE_TRANSLATION_API_KEY = "test-placeholder";
  let requests = 0;
  t.mock.method(globalThis, "fetch", async (u: string, init: RequestInit) => {
    assert.ok(u.startsWith("https://translation.googleapis.com/"));
    requests++;
    const { q } = JSON.parse(String(init.body));
    assert.deepEqual(q, ["Planejamento financeiro", "Orçamento"]);
    return Response.json({data:{translations:[{translatedText:"Planowanie finansowe"},{translatedText:"Budżet"}]}});
  });
  const doc = {
    title: "Planejamento financeiro", excerpt: "Planejamento financeiro",
    content:{type:"doc", content:[
      {type:"paragraph", content:[{type:"text", marks:[{type:"bold"}], text:" Orçamento "}]},
      {type:"text", text:"US$ 180"},
      {type:"image", attrs:{src:"https://example.test/bread.webp",alt:"Pão"}},
    ]},
  };
  try{
    const out = await translateArticleBatch(doc, "pt", "pl");
    assert.equal(out.title, "Planowanie finansowe");
    assert.equal(out.content.content[0].content?.[0].text, " Budżet ");
    assert.deepEqual(out.content.content[0].content?.[0].marks, [{type:"bold"}]);
    assert.equal(out.content.content[1].text,"US$ 180");
    assert.deepEqual(out.content.content[2],doc.content.content[2]);
    assert.equal(doc.title,"Planejamento financeiro");
    assert.equal(requests,1);
  } finally {
    if (old === undefined) delete process.env.GOOGLE_TRANSLATION_API_KEY; else process.env.GOOGLE_TRANSLATION_API_KEY=old;
  }
});
test("free fallback rejects exhausted quotas and leaves the draft unchanged", async (t) => {
  t.mock.method(globalThis,"fetch",async()=>Response.json({responseStatus:429,quotaFinished:true,responseData:{translatedText:"MYMEMORY WARNING"}}));
  await assert.rejects(translateTexts(["Este artigo precisa ser traduzido."],"pt-BR|pl"), /não foi alterado/);
});
