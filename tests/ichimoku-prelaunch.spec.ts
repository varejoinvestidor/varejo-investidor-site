import { test, expect } from "@playwright/test";
import { SUPPORTED_LOCALES, isRtlLocale, localeToHtmlLang, type SupportedLocale } from "../src/i18n/locales";
import { localizedPath } from "../src/i18n/routing";
import { ICHIMOKU_PRELAUNCH_COPY } from "../src/data/ichimokuPrelaunch";

const surfaces = ["/educacao", "/servicos", "/ferramentas/ichimoku"] as const;
const expectedCheckouts: Partial<Record<SupportedLocale, string>> = {
  ar: "https://lastlink.com/p/CAFEC7D9E",
  bn: "https://lastlink.com/p/CB89EA0EA",
  de: "https://lastlink.com/p/C04114F7A",
  en: "https://lastlink.com/p/C946F1F9A",
  es: "https://lastlink.com/p/C181986A6",
  fa: "https://lastlink.com/p/C0798E9D0",
  fr: "https://lastlink.com/p/C6A9CD408",
  he: "https://lastlink.com/p/CACCD12D9",
  hi: "https://lastlink.com/p/CF1319837",
  id: "https://lastlink.com/p/CCEADAFBF",
  it: "https://lastlink.com/p/CA04FB6AB",
  ja: "https://lastlink.com/p/C725D97B1",
  ko: "https://lastlink.com/p/CDD99577C",
  pl: "https://lastlink.com/p/C4E5DB4CE",
  pt: "https://lastlink.com/p/C1EE3F8C4",
  ru: "https://lastlink.com/p/CADAB2D81",
  th: "https://lastlink.com/p/CFFE1EDB2",
  tl: "https://lastlink.com/p/C0B0420E5",
  tr: "https://lastlink.com/p/C287F210E",
  ur: "https://lastlink.com/p/CCCE5F33E",
  vi: "https://lastlink.com/p/CA44FB0B8",
  zh: "https://lastlink.com/p/C4B671D98",
};

test.describe("Global Ichimoku storefront", () => {
  for (const locale of SUPPORTED_LOCALES) {
    test(`${locale}: localized price, simple payment box and exact checkout`, async ({ page, request }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const checkout = expectedCheckouts[locale];
      const price = locale === "pt" ? "R$ 79,90" : locale === "es" ? "€ 15" : "US$ 15";
      for (const surface of surfaces) {
        const path = localizedPath(surface, locale);
        const response = await page.goto(path, { waitUntil: "domcontentloaded" });
        expect(response?.ok(), path).toBeTruthy();
        await expect(page.locator("html")).toHaveAttribute("data-site-theme", "light");
        const card = page.locator("[data-ichimoku-prelaunch]");
        const box = card.locator("[data-ichimoku-purchase]");
        await expect(card).toHaveCount(1);
        await expect(card).toHaveAttribute("lang", localeToHtmlLang(locale));
        await expect(card).toHaveAttribute("dir", isRtlLocale(locale) ? "rtl" : "ltr");
        await expect(card).toHaveAttribute("data-checkout-enabled", checkout ? "true" : "false");
        await expect(card.getByRole("heading", { name: ICHIMOKU_PRELAUNCH_COPY[locale][0] })).toBeVisible();
        await expect(box.getByText(price, { exact: true })).toBeVisible();
        await expect(box.getByText(ICHIMOKU_PRELAUNCH_COPY[locale][4], { exact: true })).toBeVisible();
        await expect(box.locator(":scope > *")).toHaveCount(3);
        await expect(card.locator("#domine-ichimoku-availability")).toHaveCount(0);
        if (checkout) {
          await expect(box.getByRole("link", { name: ICHIMOKU_PRELAUNCH_COPY[locale][5] })).toHaveAttribute("href", `/api/ichimoku/checkout/${locale}`);
          await expect(box.getByRole("button")).toHaveCount(0);
        } else {
          await expect(box.getByRole("button", { name: ICHIMOKU_PRELAUNCH_COPY[locale][5] })).toBeDisabled();
          await expect(box.locator("a[href]")).toHaveCount(0);
        }
        await expect(card.locator("a[href*=\"lastlink.com\"]")).toHaveCount(0);
        await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
        await expect(box).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        await expect(box.locator("bdi")).toHaveCSS("color", "rgb(22, 19, 15)");
        expect(await card.evaluate(el => el.getBoundingClientRect().width)).toBeLessThanOrEqual(390);
        expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
      }
      const response = await request.get(`/api/ichimoku/checkout/${locale}`, { maxRedirects: 0 });
      if (checkout) {
        expect(response.status()).toBe(307);
        expect(response.headers()["location"]).toBe(checkout);
      } else {
        expect(response.status()).toBe(423);
        expect(response.headers()["location"]).toBeUndefined();
        expect(await response.json()).toEqual({ available: false });
      }
    });
  }
  for (const theme of ["light", "dark"] as const) {
    test(`PT desktop: ${theme} theme and three payment elements`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      // Set the user's persisted preference through the documented site-theme storage key
      // before navigation, so the boot script applies the real theme (no hydration race).
      await page.addInitScript(value => localStorage.setItem("varejo_site_theme", value), theme);
      for (const surface of surfaces) {
        await page.goto(localizedPath(surface, "pt"), { waitUntil: "domcontentloaded" });
        await expect(page.locator("html")).toHaveAttribute("data-site-theme", theme);
        const card = page.locator("[data-ichimoku-prelaunch]");
        const box = card.locator("[data-ichimoku-purchase]");
        await expect(card).toHaveCSS("background-color", theme === "light" ? "rgb(255, 255, 255)" : "rgb(5, 5, 5)");
        await expect(box.locator("bdi")).toHaveCSS("color", theme === "light" ? "rgb(22, 19, 15)" : "rgb(247, 243, 235)");
        await expect(box.getByRole("link", { name: "Comprar agora" })).toHaveAttribute("href", "/api/ichimoku/checkout/pt");
        await expect(box).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        await expect(box.locator(":scope > *")).toHaveCount(3);
        expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
      }
    });
  }
  test("unknown locale does not resolve a checkout", async ({ request }) => {
    const response = await request.get("/api/ichimoku/checkout/unknown", { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers()["location"]).toBeUndefined();
  });
});
