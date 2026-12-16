import { expect, test } from "@playwright/test";
import { whatsappChannels, whatsappLandingLocales } from "../src/data/whatsappChannels";

const visibleLanguage = { pt: "pt-BR", tl: "fil", zh: "zh-CN" } as const;

for (const { locale, label, rtl } of whatsappLandingLocales) {
  test(`shows three local Formiga benefits: ${locale}`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
    await page.route("**/api/**", (route) => route.abort());
    if (locale !== "pt") {
      await page.addInitScript((value) => localStorage.setItem("varejo_whatsapp_landing_language", value), locale);
    }
    await page.setViewportSize({ width: locale === "pt" ? 375 : 1280, height: 900 });
    const response = await page.goto("/canais-whatsapp");
    expect(response?.status()).toBe(200);
    if (locale === "pt") await page.getByRole("button", { name: new RegExp(label.replace(/[()]/g, "\\$&"), "i") }).click();
    const benefits = page.locator("#formiga .whatsapp-journey-receives");
    await expect(benefits).toBeVisible();
    await expect(benefits).toHaveAttribute("lang", visibleLanguage[locale as keyof typeof visibleLanguage] ?? locale);
    const items = benefits.getByRole("listitem");
    await expect(items).toHaveCount(3);
    await expect(items.nth(1)).toContainText(/15|۱۵|১৫/);
    for (const name of ["Formiga", "Lobo", "Harpia"]) await expect(items.nth(1)).toContainText(name);
    if (rtl) await expect(page.locator("main.whatsapp-channels-landing")).toHaveAttribute("dir", "rtl");

    const href = whatsappChannels[locale]?.formiga;
    if (href) await expect(page.locator('#formiga a[data-channel-level="formiga"]')).toHaveAttribute("href", href);

    if (locale === "pt") {
      await expect(items.nth(0)).toContainText("desenvolvimento pessoal, profissional e econômico");
      await expect(items.nth(2)).toContainText("21h, com explicação à meia-noite");
      await expect(page.locator("#lobo .whatsapp-journey-receives")).toContainText("Relatório de mercado às 17h");
      await expect(page.getByRole("link", { name: "Ir para o checkout Lastlink" })).toHaveAttribute("href", "https://lastlink.com/p/CE761BB8E/checkout-payment/");
    }
  });
}
