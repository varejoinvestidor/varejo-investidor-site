import { expect, test } from "@playwright/test";
import { serializeJsonLd } from "../src/security/serializeJsonLd";
import { GET } from "../app/api/market-tape/route";

test("dynamic structured data escapes HTML significant characters and preserves JSON", () => {
  const record = { name: "Taxa < referência & série > anterior", separator: "\u2028" };
  const value = serializeJsonLd(record);
  expect(value).not.toMatch(/[<>&\u2028\u2029]/u);
  expect(JSON.parse(value)).toEqual(record);
});

test("market tape is shared briefly by the CDN and never returns sample prices", async () => {
  const original = globalThis.fetch;
  let fail = false;
  globalThis.fetch = (async (input) => {
    if (fail) return new Response(null, { status: 503 });
    if (String(input).includes("binance.com")) return Response.json({ priceChangePercent: "1.1" });
    return Response.json({ chart: { result: [{ meta: { regularMarketPrice: 102, previousClose: 100 } }] } });
  }) as typeof fetch;
  try {
    const live = await GET();
    expect(live.headers.get("Vercel-CDN-Cache-Control")).toContain("s-maxage=45");
    const snapshot = await live.json();
    expect(snapshot.items).toHaveLength(8);
    expect(snapshot.items.find((item: { label: string }) => item.label === "EUR/USD").changePct).toBe(2);
    expect(snapshot.updatedAt).toBeTruthy();

    fail = true;
    const unavailable = await GET();
    expect(unavailable.headers.get("Vercel-CDN-Cache-Control")).toContain("s-maxage=15");
    expect(await unavailable.json()).toEqual({ items: [], updatedAt: null });
  } finally {
    globalThis.fetch = original;
  }
});
