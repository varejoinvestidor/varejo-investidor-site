import { test, expect } from "@playwright/test";
import { SUPPORTED_LOCALES, isRtlLocale, localeToHtmlLang } from "../src/i18n/locales";
import { localizedPath } from "../src/i18n/routing";
import { ICHIMOKU_PRELAUNCH_COPY, ichimokuPlannedPrice } from "../src/data/ichimokuPrelaunch";

const surfaces = ["/educacao", "/servicos", "/ferramentas/ichimoku"] as const;
test.describe("Global Ichimoku storefront", () => {
  for (const locale of SUPPORTED_LOCALES) {
    test(`${locale}: localized cards, PT checkout only and no direct external checkout`, async ({ page, request }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      for (const surface of surfaces) {
        const path = localizedPath(surface, locale);
        const response = await page.goto(path, { waitUntil: "domcontentloaded" });
        expect(response?.ok(), path).toBeTruthy();
        const card = page.locator("[data-ichimoku-prelaunch]");
        await expect(card).toHaveCount(1);
        await expect(card).toHaveAttribute("lang", localeToHtmlLang(locale));
        await expect(card).toHaveAttribute("dir", isRtlLocale(locale) ? "rtl" : "ltr");
        await expect(card).toHaveAttribute("data-checkout-enabled", locale === "pt" ? "true" : "false");
        await expect(card.getByRole("heading", { name: ICHIMOKU_PRELAUNCH_COPY[locale][0] })).toBeVisible();
        await expect(card.getByText(ichimokuPlannedPrice(locale), { exact: true })).toBeVisible();
        if (locale === "pt") {
          await expect(card.getByText("R$ 79,90", { exact: true })).toBeVisible();
          await expect(card.getByRole("link", { name: "Comprar agora" })).toHaveAttribute("href", "/api/ichimoku/checkout/pt");
          await expect(card.getByRole("button", { name: "Compra em breve" })).toHaveCount(0);
          await expect(card.locator("bdi")).toHaveCSS("color", "rgb(255, 255, 255)");
        } else {
          await expect(card.getByRole("button", { name: ICHIMOKU_PRELAUNCH_COPY[locale][5] })).toBeDisabled();
          await expect(card.locator("a[href]")).toHaveCount(0);
        }
        await expect(card.locator("a[href*=\"lastlink.com\"]")).toHaveCount(0);
        const width = await card.evaluate(el => el.getBoundingClientRect().width);
        expect(width).toBeLessThanOrEqual(390);
      }
      const locked = await request.get(`/api/ichimoku/checkout/${locale}`, { maxRedirects: 0 });
      if (locale === "pt") {
        expect(locked.status()).toBe(307);
        expect(locked.headers()["location"]).toBe("https://lastlink.com/p/C1EE3F8C4");
      } else {
        expect(locked.status()).toBe(423);
        expect(locked.headers()["location"]).toBeUndefined();
        expect(await locked.json()).toEqual({ available: false });
      }
    });
  }
  test("PT desktop: readable price in both themes and correct checkout", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const surface of surfaces) {
      await page.goto(localizedPath(surface, "pt"), { waitUntil: "domcontentloaded" });
      const card = page.locator("[data-ichimoku-prelaunch]");
      await expect(card.getByText("R$ 79,90", { exact: true })).toBeVisible();
      await expect(card.locator("bdi")).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(card.getByRole("link", { name: "Comprar agora" })).toHaveAttribute("href", "/api/ichimoku/checkout/pt");
      await page.getByRole("button", { name: "Escuro", exact: true }).last().click();
      await expect(card.locator("bdi")).toHaveCSS("color", "rgb(255, 255, 255)");
      expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
    }
  });
  test("unknown locale does not resolve a checkout", async ({ request }) => {
    const response = await request.get("/api/ichimoku/checkout/unknown", { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers()["location"]).toBeUndefined();
  });
});
