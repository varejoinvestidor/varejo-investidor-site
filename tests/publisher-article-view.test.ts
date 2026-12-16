import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTICLE_VIEW_WINDOW_MS, isArticleViewRequest, isPublisherArticleId, isRecentArticleView } from "../src/publisher/public/articleViewPolicy";
import { POST } from "../app/api/artigos/view/route";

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
  const url = "https://www.varejoinvestidor.com/api/artigos/view";
  for (const headers of ([{ "sec-purpose": "prefetch;prerender" }, { "sec-fetch-site": "cross-site" }, { "sec-fetch-site": "same-site" }] as Record<string, string>[])) {
    const response = await POST(new Request(url, { method: "POST", headers: new Headers(headers), body: id }));
    assert.equal(response.status, 403);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  for (const value of ["hello", id + id, id + " ", ""]) {
    const response = await POST(new Request(url, { method: "POST", body: value }));
    assert.equal(response.status, 400);
  }
});
