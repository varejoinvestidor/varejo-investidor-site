import { test, expect } from "@playwright/test";

const surfaces = [
  ["/partners", "partners-conselho-global"],
  ["/servicos", "servicos-capacidade"],
  ["/private", "private-relatorios"],
  ["/select", "select-estrutura"],
  ["/select", "select-para-quem"],
  ["/sinais", "research-sinais-laptop"],
  ["/relatorio-elite", "elite-historico-whatsapp"],
];

for (const width of [390, 1440]) {
  test(`restored images remain visible in light theme at ${width}px`, async ({ page, context, baseURL }, testInfo) => {
    test.setTimeout(180_000);
    await context.addCookies([
      { name: "varejo_language_selected", value: "true", url: baseURL! },
      { name: "varejo_language", value: "pt", url: baseURL! },
    ]);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/analytics/**", (route) => route.abort());
    for (const [path, asset] of surfaces) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.documentElement.setAttribute("data-site-theme", "light"));
      await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
      const image = page.locator(`img[src="/characters/${asset}-original.png"]`);
      await expect(image).toHaveCount(1);
      await image.evaluate((element) => element.scrollIntoView({ block: "center" }));
      await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(1000);
      await image.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(image).toBeInViewport();
      const box = await image.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      await page.screenshot({ path: testInfo.outputPath(`${asset}-${width}.png`), animations: "disabled" });
    }
  });
}
