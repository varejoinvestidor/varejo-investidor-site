import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTICLE_VIEW_WINDOW_MS, isArticleViewRequest, isPublisherArticleId, isRecentArticleView } from "../src/publisher/public/articleViewPolicy";
import { POST } from "../app/api/analytics/article-view/route";
import { POST as oldArticle } from "../app/api/artigos/view/route";
import { POST as oldMedia } from "../app/api/artigos/media-event/route";
import { POST as oldPrivate } from "../app/api/private/faq-event/route";
import { POST as oldSelect } from "../app/api/select/faq-event/route";
import { CONSENT_ALLOW, CONSENT_COOKIE, CONSENT_VERSION } from "../src/analytics/measurementProtocol";

test("article views have a local 30 second cooldown; old/invalid timestamps never suppress views", () => {
  const now = 1_000_000;
  assert.ok(isRecentArticleView(now - ARTICLE_VIEW_WINDOW_MS + 1, now));
  assert.equal(isRecentArticleView(now - ARTICLE_VIEW_WINDOW_MS, now), false);
  assert.equal(isRecentArticleView(now + 1, now), false);
  assert.equal(isRecentArticleView(String(now), now), false);
  assert.equal(isRecentArticleView(NaN, now), false);
});

test("article view input admits only UUIDs and actual same-origin navigation", async () => {
  const id = "bf332a77-a660-4ab6-82fc-0701eee9d453";
  assert.ok(isPublisherArticleId(id));
  assert.ok(isArticleViewRequest(new Headers({ "sec-fetch-site": "same-origin" })));
  const origin = "https://www.varejoinvestidor.com";
  const url = origin + "/api/analytics/article-view";
  const consent = { origin, cookie: CONSENT_COOKIE + "=" + CONSENT_ALLOW, "x-vi-measurement": CONSENT_VERSION };
  for (const headers of ([{ "sec-purpose": "prefetch;prerender" }, { "sec-fetch-site": "cross-site" }, { "sec-fetch-site": "same-site" }] as Record<string, string>[])) {
    const response = await POST(new Request(url, { method: "POST", headers: new Headers({ ...consent, ...headers }), body: id }));
    assert.equal(response.status, 403);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  for (const value of ["hello", id + id, id + " ", ""]) {
    const response = await POST(new Request(url, { method: "POST", headers:consent, body: value }));
    assert.equal(response.status, 400);
  }
});

test("article analytics rejects unset consent and privacy locks without reading body; old routes cannot collect", async () => {
  const origin = "https://www.varejoinvestidor.com";
  const url = origin + "/api/analytics/article-view";
  const consent = { origin, cookie: CONSENT_COOKIE + "=" + CONSENT_ALLOW, "x-vi-measurement": CONSENT_VERSION };
  for (const headers of [{ origin }, { ...consent, dnt:"1" }, { ...consent, "sec-gpc":"1" }, { ...consent, origin:"https://other.example" }]) {
    const request = new Request(url, { method:"POST", headers, body:"invalid" });
    assert.equal((await POST(request)).status, 403);
    assert.equal(request.bodyUsed, false);
  }
  for (const old of [oldArticle,oldMedia,oldPrivate,oldSelect]) assert.equal((await old()).status,410);
});
