import assert from "node:assert/strict";
import { test } from "node:test";
import { SUPPORTED_LOCALES } from "./locales";
import { getSharedNavigationCopy, researchNavLabel } from "./sharedNavigationCopy";
import { getSiteSearchCopy } from "./siteSearchCopy";

test("each supported language has navigation, level labels, and search messages", () => {
  for (const locale of SUPPORTED_LOCALES) {
    const navigation = getSharedNavigationCopy(locale);
    assert.equal(navigation.levelLinks.length, 3);
    assert.ok(Object.values(navigation).flat().every((copy) => copy.trim()), locale);
    assert.ok(Object.values(getSiteSearchCopy(locale)).every((copy) => copy.trim()), locale);
  }
});

test("non-English menus and search controls do not reuse English copy", () => {
  const englishNavigation = getSharedNavigationCopy("en");
  const englishSearch = getSiteSearchCopy("en");
  for (const locale of SUPPORTED_LOCALES) {
    if (locale === "en") continue;
    const navigation = getSharedNavigationCopy(locale);
    const search = getSiteSearchCopy(locale);
    for (const key of ["open", "close", "site", "mobile", "allLanguages", "marketLine", "inPersonEvents", "portfolioXrayTool", "compoundInterestTool"] as const) {
      assert.notEqual(navigation[key], englishNavigation[key], `${locale}: ${key}`);
    }
    for (const key of Object.keys(englishSearch) as (keyof typeof englishSearch)[]) {
      assert.notEqual(search[key], englishSearch[key], `${locale}: ${key}`);
    }
    assert.notEqual(researchNavLabel[locale], researchNavLabel.en);
  }
});

test("market names in the shared footer do not fall back to English or corrupt Vietnamese text", async () => {
  const { getMarketLabel, publicMarketSlugs } = await import("../data/marketContent");
  for (const locale of SUPPORTED_LOCALES) {
    for (const slug of publicMarketSlugs) {
      const label = getMarketLabel(slug, locale);
      assert.ok(label.trim() && !label.includes("?"), `${locale}: ${slug}`);
    }
    if (locale !== "en") assert.notEqual(getMarketLabel("acoes", locale), "Stocks", locale);
  }
  assert.equal(getMarketLabel("acoes", "vi"), "Cổ phiếu");
  assert.equal(getMarketLabel("commodities", "vi"), "Hàng hóa");
});
