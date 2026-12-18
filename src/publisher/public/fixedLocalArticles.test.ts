import { test } from "node:test";
import assert from "node:assert/strict";
import { fixedLocalArticleSlugs, prioritizeFixedLocalArticles } from "./fixedLocalArticles";

test("verified UK/MS fixed lineup leads even when the database has other published records", () => {
  for (const language of ["uk", "ms"]) {
    const archive = [...fixedLocalArticleSlugs].reverse().map((slug) => ({ language, slug, title: "fixed", featured: false }));
    const published = [
      { language, slug: "other", title: "database", featured: true },
      { language, slug: fixedLocalArticleSlugs[0], title: "duplicate", featured: true },
      { language: "en", slug: "english", title: "not eligible", featured: false },
    ];
    const result = prioritizeFixedLocalArticles(language, archive, published);
    assert.deepEqual(result.map(({ slug }) => slug), [...fixedLocalArticleSlugs, "other"]);
    assert.equal(result[0].title, "fixed");
    assert.deepEqual(result.filter(({ featured }) => featured).map(({ slug }) => slug), [fixedLocalArticleSlugs[0]]);
    assert.equal(published[0].featured, true, "do not mutate the publisher's featured value");
    assert.equal(prioritizeFixedLocalArticles(language, archive, []).length, 5);
    assert.equal(prioritizeFixedLocalArticles(language, [published[2]], []).length, 0);
  }
});
