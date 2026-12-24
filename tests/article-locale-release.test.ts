import test from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";
import { getPublisherHubCopy } from "../src/publisher/public/hubCopy";
import { portalCopy } from "../src/publisher/portal/copy";
import { articleBannerAlt, resolveArticleBanner } from "../src/publisher/data/articleBannerPresets";
import { fxproBannerArtLocale, fxproBannerSrc, FXPRO_CDN_AVAILABLE } from "../src/data/fxproBanners";
import { nativeHomePacks } from "../src/data/home-rollout";

test("24 article hubs have localized UI, no English load-more or default banner leak", () => {
  assert.equal(SUPPORTED_LOCALES.length, 24);
  const english = getPublisherHubCopy("en");
  const englishPortal = portalCopy("en");
  for (const locale of SUPPORTED_LOCALES) {
    const hub = getPublisherHubCopy(locale);
    assert.ok(hub.title && hub.subtitle && hub.loadMore && hub.all && hub.searchPlaceholder, locale);
    if (locale !== "en") {
      assert.notEqual(hub.loadMore, english.loadMore, locale);
      assert.notEqual(portalCopy(locale).bannerEyebrow, englishPortal.bannerEyebrow, locale);
      assert.notEqual(portalCopy(locale).bannerSubtitle, englishPortal.bannerSubtitle, locale);
    }
  }
});
test("article presets use official localized FxPro art or official English fallback", () => {
  for (const locale of SUPPORTED_LOCALES) {
    const expected = FXPRO_CDN_AVAILABLE.some(x => x === locale) ? locale : "en";
    assert.equal(fxproBannerArtLocale(locale), expected);
    const preset = resolveArticleBanner({ id: "fixture", preset: "fxpro", placement: "inline", image_url: "", alt: "" }, locale);
    assert.equal(preset.image_url, fxproBannerSrc(locale));
    assert.match(preset.image_url, new RegExp("mclaren-orange-" + expected + "-fscm-1324x150.png$"));
    assert.equal(preset.alt, articleBannerAlt(locale, "fxpro"));
    assert.ok(articleBannerAlt(locale, "binance"));
    assert.ok(articleBannerAlt(locale, "formiga"));
  }
  assert.equal(fxproBannerArtLocale("hi"), "en");
});
test("native UK/MS packs remain present and distinct from English", () => {
  assert.ok(nativeHomePacks.uk?.homeLiteCopy);
  assert.ok(nativeHomePacks.ms?.homeLiteCopy);
  assert.notDeepEqual(nativeHomePacks.uk.homeLiteCopy, nativeHomePacks.ms.homeLiteCopy);
});
