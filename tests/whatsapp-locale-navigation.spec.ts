import { expect, test } from "@playwright/test";
import { isRtlLocale, localeToHtmlLang, type SupportedLocale } from "../src/i18n/locales";
import { localizedPath } from "../src/i18n/routing";
import { whatsappChannels } from "../src/data/whatsappChannels";

test.use({ actionTimeout: 12_000 });

const cases: Array<{ locale: SupportedLocale; width: number }> = [
  { locale: "pt", width: 1280 },
  { locale: "pt", width: 390 },
  { locale: "en", width: 1280 },
  { locale: "es", width: 390 },
  { locale: "fr", width: 1280 },
  { locale: "ar", width: 390 },
  { locale: "tl", width: 1280 },
  { locale: "uk", width: 390 },
  { locale: "ms", width: 1280 },
];

for (const {locale, width} of cases) {
  test(`keeps ${locale} across WhatsApp navigation at ${width}px despite stale language preferences`, async ({page, context, baseURL}) => {
    await page.setViewportSize({width, height: 900});
    const stale = locale === "en" ? "pt" : "en";
    await context.addCookies([{name:"varejo_language", value:stale, url:baseURL!}, {name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.addInitScript((language) => {
      if (!sessionStorage.getItem("locale-test-seeded")) {
        localStorage.setItem("varejo_whatsapp_landing_language", language);
        localStorage.setItem("varejo_language", language);
        sessionStorage.setItem("locale-test-seeded", "1");
      }
    }, stale);
    await page.route("**/api/**", route => route.abort());
    const home = localizedPath("/",locale);
    const directory = localizedPath("/canais-whatsapp",locale);
    const about = localizedPath("/sobre",locale);
    await page.goto(home,{waitUntil:"networkidle"});
    await expect(page.locator("html")).toHaveAttribute("lang",localeToHtmlLang(locale));
    const menu = width < 1280 ? ".mobile-drawer-nav" : ".desktop-main-menu";
    if (width < 1280) {
      const button = page.locator(".mobile-menu-button");
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
    }
    const channelsLink = page.locator(menu + " a[href$='/canais-whatsapp']");
    // Check rendered href and then exercise the click, not a synthetic direct navigation.
    await expect(channelsLink).toHaveAttribute("href",directory);
    await channelsLink.click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(directory);
    const main = page.locator("main.whatsapp-channels-landing");
    await expect(main).toHaveAttribute("lang",localeToHtmlLang(locale));
    await expect(main).toHaveAttribute("dir",isRtlLocale(locale) ? "rtl" : "ltr");
    await expect(page.locator("html")).toHaveAttribute("lang",localeToHtmlLang(locale));
    await expect(main.locator("#formiga a[data-channel-level=formiga]")).toBeVisible();
    if (locale !== "uk" && locale !== "ms") {
      await expect(main.locator("#formiga a[data-channel-level=formiga]")).toHaveAttribute("href",whatsappChannels[locale]!.formiga!);
    }
    await page.reload({waitUntil:"networkidle"});
    await expect(main).toHaveAttribute("lang",localeToHtmlLang(locale));
    if (width < 1280) {
      const button = page.locator(".mobile-menu-button");
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
    }
    // UK/MS expose this link in a compact desktop menu; open it before clicking.
    const compactDesktop = width >= 1280 && (locale === "uk" || locale === "ms");
    if (compactDesktop) await page.locator(".compact-locale-nav-more > summary").click();
    await page.locator((compactDesktop ? ".compact-locale-nav-panel" : menu) + ` a[href="${about}"]`).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(about);
    await expect(page.locator("html")).toHaveAttribute("lang",localeToHtmlLang(locale));
    await page.goBack({waitUntil:"networkidle"});
    await expect(main).toHaveAttribute("lang",localeToHtmlLang(locale));
    expect(await page.evaluate(() => localStorage.getItem("varejo_language"))).toBe(stale);
  });
}

test("only an explicit WhatsApp language selection changes the canonical website language", async ({page}) => {
  await page.setViewportSize({width:390,height:900});
  await page.route("**/api/**", route => route.abort());
  await page.goto("/canais-whatsapp",{waitUntil:"networkidle"});
  await expect(page.locator("main")).toHaveAttribute("lang","pt-BR");
  await page.locator(".language-gate-compact-trigger").click();
  await page.locator("#whatsapp-lang-compact-menu").getByRole("button",{name:/English/}).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/en/canais-whatsapp");
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  expect(await page.evaluate(() => localStorage.getItem("varejo_language"))).toBe("en");
  await page.waitForLoadState("networkidle");
  await page.locator(".language-gate-compact-trigger").click();
  await page.locator("#whatsapp-lang-compact-menu").getByRole("button",{name:/Português/}).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/canais-whatsapp");
  await expect(page.locator("html")).toHaveAttribute("lang","pt-BR");
  expect(await page.evaluate(() => localStorage.getItem("varejo_language"))).toBe("pt");
});
