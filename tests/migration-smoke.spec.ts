import { test, expect } from "@playwright/test";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";

const publicPaths = ["/", "/sinais", "/educacao", "/artigos", "/partners", "/private", "/select", "/servicos", "/relatorio-elite", "/idioma"];

test("public routes and all language entry points respond", async ({ request }) => {
  test.setTimeout(120_000);
  for (const path of [...publicPaths, ...SUPPORTED_LOCALES.filter((locale) => locale !== "pt").map((locale) => `/${locale}`)]) {
    const response = await request.get(path, {
      headers: { Cookie: "varejo_language_selected=true; varejo_language=pt" },
    });
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"], path).toContain("text/html");
  }
});

test("admin remains protected without a session", async ({ request }) => {
  for (const path of ["/admin", "/admin/usuarios", "/admin/relatorio-elite", "/admin/partnership/lastlink"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect([302, 303, 307, 308], path).toContain(response.status());
    expect(response.headers().location, path).toContain("/admin/login");
  }
});

for (const width of [390, 1440]) {
  test(`public layouts and images at ${width}px`, async ({ page, context, baseURL }, testInfo) => {
    test.setTimeout(120_000);
    await context.addCookies([
      { name: "varejo_language_selected", value: "true", url: baseURL! },
      { name: "varejo_language", value: "pt", url: baseURL! },
    ]);
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/api/analytics/**", (route) => route.abort());
    for (const path of ["/", "/educacao", "/partners", "/private", "/select", "/artigos"]) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), path).toBe(200);
      await expect(page.locator(path === "/educacao" ? "#topo h2" : "h1").first()).toBeVisible();
      const images = page.locator('img[src*="characters"]:visible, img[src*="%2Fcharacters"]:visible');
      expect(await images.count(), path).toBeGreaterThan(0);
      const image = images.first();
      await image.evaluate((element) => element.scrollIntoView({ block: "center" }));
      await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await page.screenshot({ animations: "disabled", path: testInfo.outputPath(`${path.replaceAll("/", "") || "home"}-${width}.png`) });
    }
  });
}
