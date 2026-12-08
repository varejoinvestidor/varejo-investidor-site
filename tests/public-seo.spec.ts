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

test("first-time mobile readers, crawler and link previews receive the requested public HTML", async ({ request }) => {
  const agents = [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
    "Googlebot",
    "WhatsApp/2.24",
    "OAI-SearchBot/1.0",
  ];
  for (const agent of agents) {
    const headers = { "user-agent": agent, "accept-language": "de-DE" };
    const res = await request.get("/en/ferramentas/ichimoku", { headers, maxRedirects: 0 });
    expect(res.status(), agent).toBe(200);
    expect(res.headers().location).toBeUndefined();
    const html = await res.text();
    expect(html).toContain('<html lang="en"');
    expect(html).toContain(canonical("/en/ferramentas/ichimoku"));
    expect(html).toContain("Does the Ichimoku cloud predict the price?");
    expect(html).toContain('property="og:url" content="' + origin + '/en/ferramentas/ichimoku"');
    expect(html).toContain('name="twitter:description" content="Learn the five Ichimoku components');
  }
  const home = await request.get("/", {
    headers: { "accept-language": "en-US", cookie: "varejo_language=en; varejo_language_gate_completed=1" },
    maxRedirects: 0,
  });
  expect(home.status()).toBe(200);
  expect(await home.text()).toContain('<html lang="pt-BR"');
  for (const path of ["/idioma", "/canais-whatsapp"]) {
    const page = await request.get(path, {maxRedirects: 0});
    expect(page.status(), path).toBe(200);
    const html = await page.text();
    expect(html).toMatch(/name="robots" content="noindex/);
    if (path === "/idioma") {
      expect(html).toMatch(/<a href="\/en"[^>]+language-gate-option/);
      expect(html).toMatch(/<a href="\/fr"[^>]+language-gate-option/);
    }
  }
});

test("market canonicals, alternates and XML cover translated primary bodies", async ({ request }) => {
  for (const [path, target] of [["/forex", "/forex"], ["/en/forex", "/en/forex"], ["/es/forex", "/en/forex"], ["/fundos-imobiliarios", "/fundos-imobiliarios"]]) {
    const page = await request.get(path, {headers: crawler, maxRedirects: 0});
    expect(page.status(), path).toBe(200);
    const html = await page.text();
    expect(html).toContain(canonical(target));
    if (path.endsWith("forex")) {
      expect(html).toContain(alternate("pt-BR", "/forex"));
      expect(html).toContain(alternate("en", "/en/forex"));
      expect(html).not.toContain(alternate("es", "/es/forex"));
      expect(html).toContain('property="og:url" content="' + origin + target + '"');
    } else {
      expect(html).not.toContain(alternate("en", "/en/fundos-imobiliarios"));
    }
  }
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const url of ["/forex", "/en/forex", "/fundos-imobiliarios", "/ferramentas/ichimoku", "/en/ferramentas/ichimoku", "/artigos/bitcoin-liquidez-e-risco"]) {
    expect(xml).toContain(`<loc>${origin}${url}</loc>`);
  }
  expect(xml).not.toContain(`<loc>${origin}/es/forex</loc>`);
  expect(xml).not.toContain(`<loc>${origin}/en/fundos-imobiliarios</loc>`);
});

test("public articles hub has reciprocal links and local backup article remains discoverable", async ({ request }) => {
  for (const path of ["/artigos", "/en/artigos"]) {
    const response = await request.get(path, {headers: crawler, maxRedirects: 0});
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(canonical(path));
    expect(html).toContain(alternate("pt-BR", "/artigos"));
    expect(html).toContain(alternate("en", "/en/artigos"));
  }
  const response = await request.get("/artigos/bitcoin-liquidez-e-risco", {headers: crawler, maxRedirects: 0});
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain(canonical("/artigos/bitcoin-liquidez-e-risco"));
  expect(html).toContain("<time");
  expect(html).toContain("BreadcrumbList");
  expect(html).toContain(origin + "/#organization");
});
