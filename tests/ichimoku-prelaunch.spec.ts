import { test, expect } from "@playwright/test";
import { SUPPORTED_LOCALES, isRtlLocale, localeToHtmlLang } from "../src/i18n/locales";
import { localizedPath } from "../src/i18n/routing";
import { ICHIMOKU_PRELAUNCH_COPY, ichimokuPlannedPrice } from "../src/data/ichimokuPrelaunch";

const surfaces = ["/educacao", "/servicos", "/ferramentas/ichimoku"] as const;
test.describe("Global Ichimoku preview", () => {
  for (const locale of SUPPORTED_LOCALES) {
    test(`${locale}: localized cards, disabled payment and no direct checkout`, async ({ page, request }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      for (const surface of surfaces) {
        const path = localizedPath(surface, locale);
        const response = await page.goto(path, { waitUntil: "domcontentloaded" });
        expect(response?.ok(), path).toBeTruthy();
        const card = page.locator("[data-ichimoku-prelaunch]");
        await expect(card).toHaveCount(1);
        await expect(card).toHaveAttribute("lang", localeToHtmlLang(locale));
        await expect(card).toHaveAttribute("dir", isRtlLocale(locale) ? "rtl" : "ltr");
        await expect(card).toHaveAttribute("data-checkout-enabled", "false");
        await expect(card.getByRole("heading", { name: ICHIMOKU_PRELAUNCH_COPY[locale][0] })).toBeVisible();
        await expect(card.getByText(ichimokuPlannedPrice(locale), { exact: true })).toBeVisible();
        await expect(card.getByRole("button", { name: ICHIMOKU_PRELAUNCH_COPY[locale][5] })).toBeDisabled();
        await expect(card.locator("a[href]")).toHaveCount(0);
        const width = await card.evaluate(el => el.getBoundingClientRect().width);
        expect(width).toBeLessThanOrEqual(390);
      }
      const locked = await request.get(`/api/ichimoku/checkout/${locale}`, { maxRedirects: 0 });
      expect(locked.status()).toBe(423);
      expect(locked.headers()["location"]).toBeUndefined();
      expect(await locked.json()).toEqual({ available: false });
    });
  }
  test("unknown locale does not resolve a checkout", async ({ request }) => {
    const response = await request.get("/api/ichimoku/checkout/unknown", { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers()["location"]).toBeUndefined();
  });
});
