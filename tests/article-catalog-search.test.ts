import test from "node:test";
import assert from "node:assert/strict";
import { searchCatalog, normalizeCatalogQuery } from "../src/publisher/public/catalogSearch";
import { archivePosts } from "../src/data/insights/contingencyArchive";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";

const slug = "forex-ouro-e-petroleo";
test("finds the actual archived article even when there are 48 unrelated recent entries", () => {
  const catalog = archivePosts("pt");
  const post = catalog.find(x => x.slug === slug);
  assert.ok(post);
  const recent = Array.from({length:48}, (_, i) => ({ slug: `recente-${i}`, title: "Notícia recente", excerpt: "", category: null }));
  const article = { slug, title: post.title, excerpt: post.description, category: "Forex" };
  assert.equal(searchCatalog("forex ouro e petroleo", [...recent, article])[0]?.slug, slug);
  assert.equal(searchCatalog("forex, ouro e petróleo", [article, article]).length, 1);
  assert.equal(searchCatalog("termo inexistente", [article]).length, 0);
  for (const locale of SUPPORTED_LOCALES) {
    assert.ok(archivePosts(locale).some(x => x.translationKey === post.translationKey), locale);
  }
});
test("does not strip Thai vowels or Urdu letter marks when normalizing Latin accents", () => {
  assert.equal(normalizeCatalogQuery("Câmbio, petróleo"), "cambio petroleo");
  assert.equal(normalizeCatalogQuery("น้ำมัน"), "น้ำมัน");
  assert.equal(normalizeCatalogQuery("معیشت"), "معیشت");
});
