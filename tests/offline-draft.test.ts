import assert from "node:assert/strict";
import { test } from "node:test";
import { applyOfflineNodes, exportOfflineNodes, type OfflineFields } from "../src/publisher/translation/offlineDraft";

const image = (i: number) => ({ type: "image", attrs: { src: "/asset/" + i + ".png" } });
const source: OfflineFields = {
  title: "Ouro e moedas", subtitle: "", excerpt: "", seo_title: null, seo_description: null,
  content: { type: "doc", content: [
    { type: "paragraph", content: [{ type: "text", text: " Alta de 2% em 2025 ", marks: [{ type: "link", attrs: { href: "/original" } }] }] },
    ...Array.from({ length: 9 }, (_, i) => image(i)),
    { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", content: [
      { type: "paragraph", content: [{ type: "text", text: "Máxima: US$ 200" }] },
    ] }] }] },
  ] },
};
const draft = structuredClone(source);
function rows() {
  return exportOfflineNodes(source, draft).map(({ id, text }) => ({
    id, source: text, text: text.replace("Ouro e moedas", "Oro y divisas").replace("Alta de", "Subida del").replace("Máxima:", "Máximo:"),
    status: "ready",
  }));
}

test("changes only visible text, preserving links, table layout and all 9 images", () => {
  const translated = applyOfflineNodes(source, draft, rows());
  assert.equal(translated.title, "Oro y divisas");
  const from = source.content.content as any[], to = translated.content.content as any[];
  assert.equal(to[0].content[0].text, " Subida del 2% em 2025 ");
  assert.deepEqual(to[0].content[0].marks, from[0].content[0].marks);
  assert.deepEqual(to.slice(1, 10), from.slice(1, 10));
  assert.equal(to[10].content[0].content[0].content[0].content[0].text, "Máximo: US$ 200");
  assert.deepEqual(draft.content, source.content);
});
test("rejects missing, duplicated, stale, numerical and currency mismatches", () => {
  assert.throws(() => applyOfflineNodes(source, draft, rows().slice(1)), /incompleto/);
  const r = rows();
  assert.throws(() => applyOfflineNodes(source, draft, [r[0], r[0], r[1]]), /repetido/);
  for (const mutation of ["Subida del 1% em 2025", "Subida del 2% em 2026", "Subida em 2025"]) {
    assert.throws(() => applyOfflineNodes(source, draft, r.map(x => x.id.startsWith("content.0") ? { ...x, text: mutation } : x)), /valores/);
  }
  assert.throws(() => applyOfflineNodes(source, draft, r.map(x => ({ ...x, text: x.text.replace("US$", "€") }))), /valores/);
  assert.throws(() => applyOfflineNodes(source, draft, r.map(x => ({ ...x, source: x.source + "!" }))), /valores/);
});
test("won't overwrite a draft with a differently structured article", () => {
  assert.throws(() => exportOfflineNodes(source, { ...draft, content: { type: "doc", content: [image(1)] } }), /estrutura/);
});

test("will not overwrite a previously edited draft with the same node structure", () => {
  const edited = structuredClone(draft);
  ((edited.content.content as any[])[0].content[0] as any).text = "Otro análisis previo";
  assert.throws(() => exportOfflineNodes(source, edited), /já difere/);
});

test("preserves linked URLs and prevents injecting URL or money changes into text", () => {
  assert.throws(() => applyOfflineNodes(source, draft, rows().map((x) => x.id === "title" ? {...x, text: "Oro www.example.com" } : x)), /links/);
});

test("aceita persa e russo mantendo os dados, mas rejeita cópia em português ou escrita errada", () => {
  const original = { ...source, title: "Estrutura de gestão para famílias investidores", excerpt: "Aprenda a distribuir o patrimônio em diferentes mercados" };
  const copy = structuredClone(original);
  const rows = exportOfflineNodes(original, copy);
  const bundle = (t: string, e: string) => rows.map(r => ({
    id: r.id, source: r.text,
    text: r.id === "title" ? t : r.id === "excerpt" ? e : r.text,
    status: "ready",
  }));
  for (const [lang, title, excerpt] of [
    ["fa", "ساختار مدیریت برای خانواده‌های سرمایه‌گذار", "با روش‌های توزیع دارایی در بازارهای مختلف آشنا شوید"],
    ["ru", "Структура управления капиталом семей", "Как распределять активы на разных рынках"],
  ]) {
    const translated = applyOfflineNodes(original, copy, bundle(title, excerpt), lang);
    assert.equal(translated.title, title);
    assert.deepEqual(translated.content, copy.content);
  }
  assert.throws(() => applyOfflineNodes(original, copy, bundle(original.title, original.excerpt), "fa"), /idioma de destino/);
  assert.throws(() => applyOfflineNodes(original, copy, bundle("An equivalent English title", "An alternative sentence in English"), "ru"), /idioma de destino/);
});
