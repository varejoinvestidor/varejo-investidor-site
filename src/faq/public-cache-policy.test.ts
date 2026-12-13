import assert from "node:assert/strict";
import test from "node:test";
import { publicFaqHeaders, publicFaqRequest } from "./public-cache-policy";

const root = "https://www.varejoinvestidor.com/api/private/faq";
test("cache keys use a locale allowlist and reject arbitrary query variants", () => {
  assert.deepEqual(publicFaqRequest(root), { locale: "pt", cacheable: true });
  assert.deepEqual(publicFaqRequest(root + "?locale=fr"), { locale: "fr", cacheable: true });
  assert.deepEqual(publicFaqRequest(root + "?locale=tl"), { locale: "tl", cacheable: true });
  assert.deepEqual(publicFaqRequest(root + "?locale=fr&locale=en"), { locale: "fr", cacheable: false });
  assert.deepEqual(publicFaqRequest(root + "?locale=fr&nonce=x"), { locale: "fr", cacheable: false });
  assert.deepEqual(publicFaqRequest(root + "?locale=bogus"), { locale: "en", cacheable: false });
});
test("FAQ responses do not bypass Admin invalidation with an edge or browser cache", () => {
  const headers = new Headers(publicFaqHeaders());
  assert.equal(headers.get("Vercel-CDN-Cache-Control"), "no-store");
  assert.equal(headers.get("Cache-Control"), "no-store");
});
