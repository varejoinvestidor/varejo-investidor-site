import { expect, test } from "@playwright/test";
import { translations } from "../src/i18n";
import { ESTABLISHED_LOCALES } from "../src/i18n/locales";
import { languageMeta } from "../src/i18n/languageCatalog";
import { localizedPath } from "../src/i18n/routing";
import { getFormigaChannelUrl, whatsappChannels } from "../src/data/whatsappChannels";

test("all 22 supported languages retain the official support destination", () => {
  expect(ESTABLISHED_LOCALES).toHaveLength(22);
  for (const locale of ESTABLISHED_LOCALES) {
    expect(translations[locale].support.link).toBe("https://wa.me/5519983393147");
    expect(translations[locale].support.button).toBeTruthy();
    expect(whatsappChannels[locale]?.formiga).toBeTruthy();
    expect(translations[locale].freeChannel.link).toBe(whatsappChannels[locale]?.formiga);
  }
  for (const locale of ["fa", "tl", "zh"]) {
    expect(translations[locale].support.button).not.toBe(translations.en.support.button);
    expect(translations[locale].contact.title).not.toBe(translations.en.contact.title);
  }
});

for (const locale of ESTABLISHED_LOCALES) {
  test(`home support and channel destinations: ${locale}`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL! }]);
    await page.route("**/api/**", (route) => route.abort());
    await page.goto(localizedPath("/", locale), { waitUntil: "domcontentloaded" });
    const support = page.locator("[data-home-support]");
    await expect(support).toHaveCount(2);
    for (const link of await support.all()) {
      await expect(link).toHaveAttribute("href", translations[locale].support.link);
      await expect(link).toHaveText(translations[locale].support.button);
    }
    const formiga = getFormigaChannelUrl(locale, translations[locale].freeChannel.link);
    await expect(page.locator(".mobile-drawer-actions .is-primary")).toHaveAttribute("href", whatsappChannels[locale]!.formiga!);
    await expect(page.locator("[data-mobile-channel=\"lobo\"]")).toHaveAttribute("href", whatsappChannels[locale]!.lobo!);
    await expect(page.locator(".home-hero a[href='" + formiga + "']").first()).toBeAttached();
    await expect(page.locator(".home-flow-section .level-card").first()).toHaveAttribute("href", formiga);
  });
}

test("language selection preserves a deep link, query and anchor", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL! }]);
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("/educacao?utm_source=qa#formacao", { waitUntil: "domcontentloaded" });
  await page.locator("footer").getByRole("button", { name: languageMeta.en.name, exact: true }).click();
  await expect(page).toHaveURL(/\/en\/educacao\?utm_source=qa#formacao$/);
});
