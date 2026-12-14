import assert from "node:assert/strict";
import { test } from "node:test";
import { translateDraftLocally } from "../src/publisher/translation/browserTranslate";

const input = {
  title: "O mundo dos ativos globais em perspectiva",
  subtitle: "Perspectivas para quem começa a investir",
  excerpt: "Uma carteira usa exposição a países, moedas e classes diferentes.",
  seo_title: null, seo_description: null,
  content: { type: "doc", content: [
    { type: "paragraph", content: [{ type: "text", text: " Uma carteira usa exposição a países, moedas e classes diferentes. ", marks: [{ type: "link", attrs: { href: "https://example.com/origem" } }] }] },
    { type: "youtube", attrs: { src: "https://example.com/video" } },
    { type: "image", attrs: { src: "https://example.com/capa.png", alt: "Mapa mundial" } },
  ] },
};

test("traduz em memória, reaproveita trechos e preserva estrutura e URLs", async () => {
  let calls = 0;
  const copy = await translateDraftLocally(input, { translate: async (text) => { calls++; return "Trad: " + text; }, destroy() {} });
  assert.equal(calls, 4);
  assert.equal(copy.content.content[0].content?.[0]?.marks?.[0]?.attrs.href, "https://example.com/origem");
  assert.equal(copy.content.content[0].content?.[0]?.text, " Trad: Uma carteira usa exposição a países, moedas e classes diferentes. ");
  assert.deepEqual(copy.content.content[1], input.content.content[1]);
  assert.deepEqual(copy.content.content[2], { type: "image", attrs: {src: "https://example.com/capa.png", alt: "Trad: Mapa mundial"} });
  assert.equal(input.title, "O mundo dos ativos globais em perspectiva");
});

test("rejeita tradução incompleta e texto devolvido no idioma de origem", async () => {
  await assert.rejects(translateDraftLocally(input, {translate: async () => "", destroy() {}}), /trecho vazio/);
  await assert.rejects(translateDraftLocally(input, {translate: async (text) => text, destroy() {}}), /confirmar/);
});

test("mantém um fragmento numérico no fim de um parágrafo longo sem enviá-lo ao Chrome", async () => {
  const words = "carteira ".repeat(133) + "já ";
  const result = await translateDraftLocally({ ...input, excerpt: words + "  USD 2025 — 12%" }, {
    translate: async (text) => {
      assert.match(text, /[a-z]/i);
      return "Описание";
    }, destroy() {},
  });
  assert.equal(result.excerpt, "Описание   USD 2025 — 12%");
});

test("tenta novamente quando o Chrome devolve texto vazio uma única vez", async () => {
  let calls = 0;
  const result = await translateDraftLocally(input, {
    translate: async () => ++calls === 1 ? "  " : "Русский перевод",
    destroy() {},
  });
  assert.equal(calls, 5);
  assert.equal(result.title, "Русский перевод");
  assert.notEqual(input.title, result.title);
});
