import { expect, test } from "@playwright/test";

const crawler = { "user-agent": "Googlebot", "accept-language": "en-US" };
const routes = [
  ["sinais", "signals"],
  ["educacao", "education"],
  ["servicos", "services"],
  ["sobre", "about"],
] as const;

test("localized canonical routes render directly and only aliases redirect", async ({ request }) => {
  for (const locale of ["en", "fr", "hi"]) {
    for (const [path, alias] of routes) {
      const localized = `/${locale}/${path}`;
      const content = await request.get(localized, { headers: crawler, maxRedirects: 0 });
      expect(content.status(), localized).toBe(200);
      const html = await content.text();
      expect(html).toContain(`<html lang="${locale}"`);
      expect(html).toContain(`<link rel="canonical" href="https://www.varejoinvestidor.com${localized}"`);
      const redirect = await request.get(`/${locale}/${alias}`, { headers: crawler, maxRedirects: 0 });
      expect(redirect.status(), `/${locale}/${alias}`).toBe(301);
      expect(new URL(redirect.headers().location, redirect.url()).pathname).toBe(localized);
    }
  }
  const unknown = await request.get("/unsupported-locale/sinais", { headers: crawler });
  expect(unknown.status()).toBe(404);
});
