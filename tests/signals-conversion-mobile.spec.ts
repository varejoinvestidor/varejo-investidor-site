import { expect, test } from "@playwright/test";
import { SUPPORTED_LOCALES, isLimitedWebsiteLocale, localeToHtmlLang } from "../src/i18n/locales";
import { whatsappChannels, siteLocaleToWhatsAppLocale } from "../src/data/whatsappChannels";
import { getSignalSelectCopy } from "../src/data/signalsResearchCopy";
import { limitedSignalsCopy } from "../src/data/signalsPublicRolloutCopy";
import { getInternationalSignalPrices } from "../src/data/signalsInternationalPricing";
import { getSignalInterfaceCopy } from "../src/data/signalsInterfaceCopy";
import { localizedPath } from "../src/i18n/routing";

// Executes read-only against the branch preview or its local dev server.
// npm exec playwright test tests/signals-conversion-mobile.spec.ts -- --workers=2
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

for (const locale of SUPPORTED_LOCALES) {
  test(`sinais ${locale}: 390px, links, currency and copy`, async ({ page }) => {
    await page.goto(localizedPath("/sinais", locale), { waitUntil: "domcontentloaded" });
    const main = page.locator("main.signals-page");
    await expect(main).toHaveAttribute("lang", localeToHtmlLang(locale));
    const hero = main.locator(".signals-hero a[href*='whatsapp.com/channel/']");
    const level = main.locator("#escolha-seu-nivel [data-research-switch-panel]").first();
    const freeLink = level.locator("a[href*='whatsapp.com/channel/']");
    const selection = main.locator("#comparar-elite-e-select h2");
    const plans = main.locator("#elite-packages");

    if (isLimitedWebsiteLocale(locale)) {
      await expect(hero).toHaveCount(0);
      await expect(freeLink).toHaveCount(0);
      await expect(selection).toHaveText(limitedSignalsCopy[locale].select.title);
      for (const [period, amount] of limitedSignalsCopy[locale].prices) {
        await expect(plans.getByText(period, { exact: true })).toBeVisible();
        await expect(plans.getByText(amount, { exact: true })).toBeVisible();
      }
    } else {
      const channelLocale = siteLocaleToWhatsAppLocale(locale);
      expect(channelLocale).not.toBeNull();
      const official = whatsappChannels[channelLocale!];
      expect(official?.lobo).toBeTruthy();
      expect(official?.formiga).toBeTruthy();
      expect(official?.lobo).not.toBe(official?.formiga);
      await expect(hero).toHaveAttribute("href", official!.lobo!);
      await expect(freeLink).toHaveAttribute("href", official!.lobo!);
      await expect(freeLink).toBeVisible();
      await expect(main.locator("a[href='" + official!.formiga! + "']").first()).toHaveAttribute("href", official!.formiga!);
      await expect(selection).toHaveText(getSignalSelectCopy(locale).title);
      const example = main.locator(".signal-phone-hero");
      const [badge, eyebrow] = getSignalInterfaceCopy(locale)[0];
      await expect(example.getByText(badge, { exact: true })).toBeVisible();
      await expect(example.getByText(eyebrow, { exact: true })).toBeVisible();
      if (locale !== "pt") {
        for (const [period, amount] of getInternationalSignalPrices(locale)) {
          await expect(plans.getByText(period, { exact: true })).toBeVisible();
          await expect(plans.getByText(amount, { exact: true })).toBeVisible();
        }
        await expect(plans).not.toContainText("R$");
        await expect(selection).not.toContainText("R$");
      }
    }

    await expect(main).toBeVisible();
    const horizontalOverflow = await page.evaluate(() =>
      document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(horizontalOverflow).toBe(false);
  });
}
