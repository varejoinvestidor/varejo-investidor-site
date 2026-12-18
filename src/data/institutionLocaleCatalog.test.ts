import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ESTABLISHED_LOCALES } from "../i18n/locales";
import { getInstitutionLocaleCatalog } from "./institutionLocaleCatalog";

const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test("each supported locale has separate, nonempty local and global groups", () => {
  for (const locale of ESTABLISHED_LOCALES) {
    const { lang, local, global } = getInstitutionLocaleCatalog(locale);
    assert.equal(lang, locale);
    assert.ok(local.label.trim() && local.markets.trim() && global.label.trim(), locale);
    assert.ok(local.brands.length >= 2 && global.brands.length >= 7, locale);
    const domains = [...local.brands, ...global.brands].map(b => b.domain.toLowerCase().replace(/^www\./, ""));
    assert.equal(new Set(domains).size, domains.length, locale);
    assert.equal(local.brands.some(brand => brand.domain === "bb.com.br"), locale === "pt", locale);
  }
  assert.equal(getInstitutionLocaleCatalog("unsupported").lang, "en");
});

test("the international local shelf is one complete five-card row", () => {
  const target = ["es", "fr", "de", "it", "ar", "fa", "hi", "ur", "bn", "tr", "ru", "id", "vi", "th", "tl", "zh", "ja", "ko", "pl", "he"];
  for (const locale of target) {
    const { local } = getInstitutionLocaleCatalog(locale);
    assert.equal(local.brands.length, 5, locale);
    assert.equal(new Set(local.brands.map(brand => brand.icon)).size, 5, locale);
    assert.equal(new Set(local.brands.map(brand => brand.name)).size, 5, locale);
  }
  assert.equal(getInstitutionLocaleCatalog("de").local.markets, "Deutschland");
  assert.ok(getInstitutionLocaleCatalog("pt").local.brands.length > 5);
});

test("all rendered locale marks are real local png assets, not external requests", () => {
  for (const locale of ESTABLISHED_LOCALES) {
    const { local, global } = getInstitutionLocaleCatalog(locale);
    for (const brand of [...local.brands, ...global.brands]) {
      assert.match(brand.icon, /^(?:[a-z0-9-]+\/)?[a-z0-9-]+$/);
      const path = join(process.cwd(), "public/brands/institutions", brand.icon + ".png");
      assert.ok(existsSync(path), path);
      const asset = readFileSync(path);
      assert.ok(asset.subarray(0, 8).equals(pngHeader), path);
      assert.ok(asset.length <= 32_768, path);
    }
  }
});
