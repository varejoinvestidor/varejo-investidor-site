import assert from "node:assert/strict";
import { test } from "node:test";
import { publicSourceFetch } from "../src/publisher/supabase/public";

test("snapshot refresh never uses a cached HTTP response", async (t) => {
  let options: RequestInit | undefined;
  t.mock.method(globalThis, "fetch", async (_: RequestInfo | URL, init?: RequestInit) => {
    options = init;
    return new Response("ok");
  });

  const response = await publicSourceFetch("https://example.test/public-data", {
    cache: "force-cache",
    headers: { "accept": "application/json" },
  });
  assert.equal(await response.text(), "ok");
  assert.equal(options?.cache, "no-store");
  assert.equal(new Headers(options?.headers).get("accept"), "application/json");
  assert.ok(options?.signal instanceof AbortSignal);
});

test("snapshot reads preserve abort from a caller and from a Request object", async (t) => {
  const signals: AbortSignal[] = [];
  t.mock.method(globalThis, "fetch", async (_: RequestInfo | URL, init?: RequestInit) => {
    assert.ok(init?.signal);
    signals.push(init.signal);
    return new Response();
  });

  const controller = new AbortController();
  await publicSourceFetch("https://example.test/public-data", { signal: controller.signal });
  controller.abort();
  assert.equal(signals[0].aborted, true);

  const requestController = new AbortController();
  await publicSourceFetch(new Request("https://example.test/public-data", { signal: requestController.signal }));
  requestController.abort();
  assert.equal(signals[1].aborted, true);
});
