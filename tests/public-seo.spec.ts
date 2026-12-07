import { expect, test } from "@playwright/test";

const origin = "https://www.varejoinvestidor.com";
const crawler = { "user-agent": "Googlebot", "accept-language": "en-US" };
const canonical = (path: string) => `<link rel="canonical" href="${origin}${path}"`;
const alternate = (lang: string, path: string) => `hrefLang="${lang}" href="${origin}${path}"`;

test("report canonicals and localized alternates point to reciprocal real URLs", async ({ request }) => {
  for (const [path, lang] of [["/relatorio-elite", "pt-BR"], ["/elite-report", "en"], ["/elite-report-hi", "hi"], ["/fr/elite-report", "fr"]]) {
    const res = await request.get(path, { headers: crawler, maxRedirects: 0 });
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain(canonical(path));
    expect(html).toContain(`<html lang="${lang}"`);
    expect(html).toContain(alternate("pt-BR", "/relatorio-elite"));
    expect(html).toContain(alternate("hi", "/elite-report-hi"));
    expect(html).toContain(alternate("fr", "/fr/elite-report"));
    expect(html).not.toContain("/en/relatorio-elite");
  }
});

test("platform metadata distinguishes fully translated bodies and fallback content", async ({ request }) => {
  for (const [path, target] of [
    ["/plataformas/metatrader-5", "/plataformas/metatrader-5"],
    ["/en/platforms/metatrader-5", "/en/platforms/metatrader-5"],
    ["/fr/platforms/metatrader-5", "/en/platforms/metatrader-5"],
  ]) {
    const res = await request.get(path, { headers: crawler, maxRedirects: 0 });
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain(canonical(target));
    expect(html).toContain(alternate("pt-BR", "/plataformas/metatrader-5"));
    expect(html).toContain(alternate("ar", "/ar/platforms/metatrader-5"));
    expect(html).not.toContain(alternate("fr", "/fr/platforms/metatrader-5"));
  }
});

test("checkout responses remain reachable but are not indexable and do not advertise alternates", async ({ request }) => {
  for (const path of ["/sucesso", "/cancelado"]) {
    const res = await request.get(path, { headers: crawler, maxRedirects: 0 });
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(html).not.toContain('<link rel="canonical"');
    expect(html).not.toContain('hrefLang=');
  }
});

test("sitemap lists public platform and report canonicals without manufactured dates", async ({ request }) => {
  const res = await request.get("/sitemap.xml", { headers: crawler, maxRedirects: 0 });
  expect(res.status()).toBe(200);
  const xml = await res.text();
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => entry);
  expect(entries.length).toBeGreaterThan(300);
  for (const path of ["/", "/sinais", "/artigos", "/relatorio-elite", "/elite-report-hi", "/plataformas/metatrader-5", "/es/platforms/tradingview"]) {
    const entry = entries.find((value) => value.includes(`<loc>${origin}${path}</loc>`));
    expect(entry, path).toBeTruthy();
    expect(entry, path).not.toContain("<lastmod>");
  }
  for (const path of ["/sucesso", "/cancelado", "/canais-whatsapp", "/fa/platforms/metatrader-5", "/fil/platforms/metatrader-5", "/fr/platforms/metatrader-5"]) {
    expect(xml).not.toContain(`<loc>${origin}${path}</loc>`);
  }
  expect(xml).not.toContain("<changefreq>");
  expect(xml).not.toContain("<priority>");
  const robots = await request.get("/robots.txt", { headers: crawler });
  expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
});
