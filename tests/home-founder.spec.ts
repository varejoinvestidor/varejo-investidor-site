import { expect, test } from "@playwright/test";
import { homeFounderCopy } from "../src/i18n/homeFounderCopy";
import { isRtlLocale, SUPPORTED_LOCALES } from "../src/i18n/locales";
import { verifiedLocalizedPath } from "../src/i18n/routing";

test("founder summary is native and complete for all 24 website locales", () => {
  expect(Object.keys(homeFounderCopy).sort()).toEqual([...SUPPORTED_LOCALES].sort());
  expect(new Set(Object.values(homeFounderCopy).map((copy) => copy[0])).size).toBe(24);
  for (const locale of SUPPORTED_LOCALES) {
    const [title, biography, mission, biographyLink] = homeFounderCopy[locale];
    expect(title).toContain("Varejo Investidor");
    expect(biography).toMatch(/2018|۲۰۱۸|২০১৮/);
    expect(mission).toContain("Varejo Investidor");
    expect(biographyLink.length).toBeGreaterThan(5);
    expect(verifiedLocalizedPath("/sobre", locale)).toBeTruthy();
  }
});

const layoutCases = [
  { locale: "pt", width: 390, theme: "light" },
  { locale: "pt", width: 1280, theme: "dark" },
  { locale: "en", width: 390, theme: "dark" },
  { locale: "en", width: 1280, theme: "light" },
  { locale: "ar", width: 390, theme: "light" },
  { locale: "he", width: 1280, theme: "dark" },
  { locale: "fa", width: 390, theme: "dark" },
  { locale: "hi", width: 390, theme: "light" },
  { locale: "ja", width: 1280, theme: "light" },
  { locale: "ms", width: 390, theme: "dark" },
  { locale: "uk", width: 390, theme: "light" },
] as const;

const testedLocales = new Set<string>(layoutCases.map(({ locale }) => locale));
const otherLocales = SUPPORTED_LOCALES.filter((locale) => !testedLocales.has(locale)).map((locale) => ({ locale, width: 390, theme: "light" as const }));

for (const { locale, width, theme } of [...layoutCases, ...otherLocales]) {
  test(`founder section ${locale} ${width}px ${theme}`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width, height: 844 });
    await context.addCookies([
      { name: "varejo_language_gate_completed", value: "1", url: baseURL! },
    ]);
    await page.addInitScript((pref) => localStorage.setItem("varejo_site_theme", pref), theme);
    await page.route("**/api/**", (route) => route.abort());
    await page.goto(verifiedLocalizedPath("/", locale)!, { waitUntil: "domcontentloaded" });
    const founder = page.locator("#quem-esta-por-tras");
    await expect(founder).toHaveCount(1);
    await founder.scrollIntoViewIfNeeded();
    await expect(page.locator("html")).toHaveAttribute("data-site-theme", theme);
    await expect(founder.getByRole("heading", { name: homeFounderCopy[locale][0] })).toBeVisible();
    await expect(founder).toHaveAttribute("dir", isRtlLocale(locale) ? "rtl" : "ltr");
    await expect(founder.locator("p")).toHaveCount(2);
    await expect(founder.getByRole("link")).toHaveAttribute("href", verifiedLocalizedPath("/sobre", locale)!);
    const photo = founder.getByRole("img", { name: "Vinicius Pereira" });
    await expect(photo).toHaveAttribute("src", /vinicius-pereira/);
    await expect.poll(async () => await photo.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    const layout = await founder.evaluate((node) => {
      const figure = node.querySelector("figure")!.getBoundingClientRect();
      const heading = node.querySelector("h2")!.getBoundingClientRect();
      const outer = node.getBoundingClientRect();
      return {
        outerLeft: outer.left,
        outerRight: outer.right,
        headingLeft: heading.left,
        headingRight: heading.right,
        figureLeft: figure.left,
        figureRight: figure.right,
        headingTop: heading.top,
        figureBottom: figure.bottom,
      };
    });
    expect(layout.headingLeft).toBeGreaterThanOrEqual(layout.outerLeft);
    expect(layout.headingRight).toBeLessThanOrEqual(layout.outerRight + 1);
    expect(layout.figureLeft).toBeGreaterThanOrEqual(layout.outerLeft);
    expect(layout.figureRight).toBeLessThanOrEqual(layout.outerRight + 1);
    if (width < 768) expect(layout.headingTop).toBeGreaterThan(layout.figureBottom);
  });
}
