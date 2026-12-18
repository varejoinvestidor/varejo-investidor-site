import { test } from "node:test";
import assert from "node:assert/strict";
import { isRtlLocale, isSupportedLocale, SUPPORTED_LOCALES } from "./locales";
import { LANGUAGE_CATALOG } from "./languageCatalog";
import { localizedPath, normalizeUrlLocaleSegment } from "./routing";
import { publisherHubPathForLocale } from "./publisherHubPaths";
import { getSiteSocialLinksForLanguage } from "../config/siteSocialLinks";

test("UK and MS have native LTR home and article catalog without aliases to Russia or Indonesia", () => {
  const expected = { uk: "Українська", ms: "Bahasa Melayu" };
  assert.equal(SUPPORTED_LOCALES.length, 24);
  for (const [locale, nativeName] of Object.entries(expected)) {
    assert.ok(isSupportedLocale(locale));
    assert.equal(normalizeUrlLocaleSegment(locale), locale);
    assert.equal(isRtlLocale(locale), false);
    assert.equal(LANGUAGE_CATALOG.find((x) => x.locale === locale)?.nativeName, nativeName);
    assert.equal(localizedPath("/", locale), `/${locale}`);
    assert.equal(publisherHubPathForLocale(locale), `/${locale}/artigos`);
    assert.equal(localizedPath("/artigos/test", locale), `/${locale}/artigos/test`);
    assert.deepEqual(getSiteSocialLinksForLanguage(locale), []);
  }
});

test("limited locales don't claim unavailable content and keep existing locale links stable", () => {
  for (const locale of ["uk", "ms"]) {
    assert.equal(localizedPath("/untranslated-page", locale), "/en/untranslated-page");
    assert.equal(localizedPath("/mercados", locale), "/en/mercados");
  }
  assert.equal(localizedPath("/sinais", "pt"), "/sinais");
  assert.equal(localizedPath("/sinais", "id"), "/id/sinais");
  assert.equal(localizedPath("/sinais", "ru"), "/ru/sinais");
  assert.equal(publisherHubPathForLocale("tl"), "/fil/artigos");
});

test("each new locale exposes only its authorized existing channel pair with language labels", async () => {
  const { websiteLanguageChannelLinks } = await import("../components/WebsiteLanguageChannelLinks");
  const { whatsappChannels } = await import("../data/whatsappChannels");
  for (const [target, source, label] of [["uk", "en", "англійською"], ["ms", "id", "bahasa Indonesia"]] as const) {
    const { options } = websiteLanguageChannelLinks(target);
    assert.deepEqual(options.map(({ href }) => href), [whatsappChannels[source]?.formiga, whatsappChannels[source]?.lobo]);
    assert.deepEqual(options.map(({ label: value }) => value), [`Formiga (${label})`, `Lobo (${label})`]);
  }
});
