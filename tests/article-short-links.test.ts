import test from "node:test";
import assert from "node:assert/strict";
import { canonicalArticlePath, articleShortCode, publicArticleShortIndex } from "../src/publisher/public/articleShortLink";
const origin = "https://www.varejoinvestidor.com";
test("native AR and HE paths canonicalize and stay language-specific", () => {
  const ar = canonicalArticlePath("/ar/artigos/دخل-غير-منتظم-كم-تدخر-لشهر-ضعيف", origin)!;
  const he = canonicalArticlePath("/he/artigos/הכנסה-לא-קבועה-כמה-לחסוך-לחודש-חלש", origin)!;
  assert.equal(articleShortCode(ar), "93b2973840542b");
  assert.equal(articleShortCode(he), "fa4ca75608a81b");
  assert.equal(canonicalArticlePath(origin + ar + "?utm_source=wa#title", origin), ar);
  assert.notEqual(articleShortCode(ar), articleShortCode(he));
  assert.deepEqual(publicArticleShortIndex([origin+ar, origin+he, origin+ar], origin), {
    [articleShortCode(ar)]: ar, [articleShortCode(he)]: he,
  });
});
test("no external or non-article redirect", () => {
  for (const value of ["https://evil.example/he/artigos/x", "/ar/artigos", "/ar/artigos/a%2Fb", "/he/artigos/%5c..", "/admin/artigos/x", "/ar/artigos/a/b", "//evil.example/ar/artigos/x", "/ar/artigos/%00"]) {
    assert.equal(canonicalArticlePath(value, origin), null, value);
  }
});
