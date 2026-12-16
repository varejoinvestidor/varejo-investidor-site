import assert from "node:assert/strict";
import { test } from "node:test";
import nextConfig from "../next.config.mjs";
import { POST } from "../app/api/analytics/event/route";

const page = {
  kind: "page_view",
  path: "/fr/artigos",
  pageTitle: "Marchés et économie",
  locale: "fr",
  referrer: "https://example.com/",
  sessionId: "test-session",
  timezone: "America/Sao_Paulo",
};

function event(body: BodyInit, ip = "192.0.2.1", headers?: Record<string, string>) {
  return POST(new Request("http://localhost/api/analytics/event", {
    method: "POST",
    headers: {
      "User-Agent": "Local analytics regression test",
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
      ...headers,
    },
    body,
  }));
}

test("runtime policy limits embedding without restricting scripts or outbound frames", async () => {
  const routes = await nextConfig.headers();
  const csp = routes.find(route => route.source === "/(.*)")?.headers.find((header: { key: string; value: string }) => header.key === "Content-Security-Policy")?.value;
  assert.equal(csp, "object-src 'none'; base-uri 'self'; frame-ancestors 'self'");
});

test("valid page views (beacon) and clicks (fetch) are accepted without external writes", async t => {
  const previous = process.env;
  process.env = { ...previous };
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  t.after(() => { process.env = previous; });

  assert.equal((await event(new Blob([JSON.stringify(page)], { type: "application/json" }))).status, 204);
  assert.equal((await event(JSON.stringify({
    ...page, kind: "click", elementKey: "whatsapp-fr-lobo", elementLabel: "Canal Loup",
  }))).status, 204);
  assert.equal((await event(JSON.stringify({ ...page, timezone: 5 }))).status, 400);

  const largeTitle = JSON.stringify({ ...page, pageTitle: "é".repeat(33_000) });
  assert.equal((await event(largeTitle)).status, 413);
  assert.equal((await event(largeTitle, "192.0.2.1", { "content-length": String(Buffer.byteLength(largeTitle)) })).status, 413);

  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  for (let i = 0; i < 120; i++) {
    assert.equal((await event(JSON.stringify(page), "2001:db8::1")).status, 204);
  }
  const limited = await event(JSON.stringify(page), "2001:db8::1");
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "60");
  now += 60_000;
  assert.equal((await event(JSON.stringify(page), "2001:db8::1")).status, 204);
});
