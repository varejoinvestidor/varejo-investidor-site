import { strict as assert } from "node:assert";
import { test } from "node:test";
import { editorialTrio, mfoSlug, resolveEditorialPlan } from "./editorialTrio";

const text = (type: string, value: string) => ({ type, content: [{type:"text", text:value}] });
const first = text("heading", "3. O que os dados internacionais revelam?");
const second = text("paragraph","É importante observar que reorganizações societárias, holdings, estruturas internacionais e estratégias sucessórias exigem análise jurídica e tributária individualizada. Não existe uma solução universal para todas as famílias.");
const third = text("paragraph","Um dos principais argumentos econômicos do modelo multifamiliar é o compartilhamento de infraestrutura.");
const src = "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795713094544-Pir__mide_da_Prosperidade_Verde_e_Dourada.png";
const art = { type:"image", attrs:{src, alt:""} };
const banner = { type:"publisherInlineBanner", attrs:{src} };
const captioned = { ...art, attrs:{src,title:"Evidence"} };
const linked = { ...art, attrs:{src,href:"https://example.org"} };
const unmatched = { ...art, attrs:{src:"https://example.org/other.svg"} };
const table = { type:"table" };
const content = [art, first, banner, captioned, second, linked, unmatched, table, third];
const doc = { type:"doc", content };
test("only the complete registered PT trio opt-in suppresses exact decorative image refs", () => {
  const pilot = editorialTrio("pt",mfoSlug,doc,null);
  assert.equal(pilot?.examples.length, 3);
  assert.deepEqual(pilot?.content.content, content.slice(1));
  assert.equal(doc.content.length,9);
  assert.deepEqual(editorialTrio("pt",mfoSlug,doc,src)?.content.content, content);
  assert.equal(editorialTrio("fr",mfoSlug,doc,null),null);
  assert.equal(editorialTrio("pt","other",doc,null),null);
  assert.equal(editorialTrio("pt","__proto__",doc,null),null);
});
test("missing, repeated or out-of-order anchors preserve all original editorial media", () => {
  for (const content of [[art,first,third],[art,first,second,second,third],[art,first,third,second]]) {
    assert.equal(editorialTrio("pt",mfoSlug,{type:"doc",content},null),null);
  }
});

test("a data-bearing image can be replaced only with explicit exact src and alt", () => {
  const alt = "Gráfico de saldo sem novas entradas";
  const known = { type:"image", attrs:{src,alt} };
  const changed = { type:"image", attrs:{src,alt:alt+" atualizado"} };
  const linked = { type:"image", attrs:{src,alt,href:"https://example.net"} };
  const nodes = [first,known,second,changed,linked,third];
  const doc = { type:"doc",content:nodes };
  const specs = editorialTrio("pt",mfoSlug,doc,null)!.examples;
  const noOptin = resolveEditorialPlan(doc,null,specs,new Set([src]));
  assert.deepEqual(noOptin?.content.content,nodes);
  const optin = resolveEditorialPlan(doc,null,specs,new Set(),{src,alt});
  assert.deepEqual(optin?.content.content,[first,second,changed,linked,third]);
  const cover = resolveEditorialPlan(doc,src,specs,new Set(),{src,alt});
  assert.deepEqual(cover?.content.content,nodes);
});
