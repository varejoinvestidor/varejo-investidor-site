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
test("bundled or noncanonical requests are not accidentally cached as a successful read", () => {
  assert.equal(new Headers(publicFaqHeaders(true)).get("Vercel-CDN-Cache-Control"), "public, s-maxage=60");
  assert.equal(new Headers(publicFaqHeaders(true, true)).get("Vercel-CDN-Cache-Control"), "public, s-maxage=30");
  assert.equal(new Headers(publicFaqHeaders(false, true)).get("Cache-Control"), "no-store");
});
