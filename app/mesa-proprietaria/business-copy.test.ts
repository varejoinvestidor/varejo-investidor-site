import assert from "node:assert/strict";
import test from "node:test";
import { ESTABLISHED_LOCALES } from "../../src/i18n/locales";
import { businessPt, type DeskBusinessCopy } from "./business-copy";
import { businessEu } from "./business-eu";
import { businessAsia } from "./business-asia";
import { businessOther } from "./business-other";

test("business models and demonstratives are complete for every supported language", () => {
  const texts: Record<(typeof ESTABLISHED_LOCALES)[number], DeskBusinessCopy> = {
    pt: businessPt, ...businessEu, ...businessAsia, ...businessOther,
  };
  assert.deepEqual(Object.keys(texts).sort(), [...ESTABLISHED_LOCALES].sort());
  for (const lang of ESTABLISHED_LOCALES) {
    const localized = texts[lang];
    assert.deepEqual(Object.keys(localized).sort(), Object.keys(businessPt).sort(), lang);
    for (const key of Object.keys(businessPt) as (keyof DeskBusinessCopy)[]) {
      const baseline = businessPt[key];
      const value = localized[key];
      if (Array.isArray(baseline)) {
        assert(Array.isArray(value), `${lang}: ${key}`);
        assert.equal(value.length, baseline.length, `${lang}: ${key}`);
        assert(value.flat().every(el => el.trim().length > 0), `${lang}: ${key}`);
      } else {
        assert.equal(typeof value, "string", `${lang}: ${key}`);
        assert(String(value).trim(), `${lang}: ${key}`);
      }
      if (lang !== "en") assert.notDeepEqual(value, texts.en[key], `${lang}: ${key} repeats English`);
    }
  }
});
