import assert from "node:assert/strict";
import test from "node:test";
import { ESTABLISHED_LOCALES } from "../../src/i18n/locales";
import { propDeskNames } from "../../src/i18n/propDeskNames";
import { pt, type DeskCopy } from "./copy";
import { europe } from "./copy-europe";
import { asia } from "./copy-asia";
import { other } from "./copy-other";

const packs: Record<(typeof ESTABLISHED_LOCALES)[number], DeskCopy> = { pt, ...europe, ...asia, ...other };

test("every supported language has independent Mesa guide copy and a footer label", () => {
  assert.deepEqual(Object.keys(packs).sort(), [...ESTABLISHED_LOCALES].sort());
  assert.deepEqual(Object.keys(propDeskNames).filter((locale) => locale !== "uk" && locale !== "ms").sort(), [...ESTABLISHED_LOCALES].sort());
  const en = packs.en;
  for (const locale of ESTABLISHED_LOCALES) {
    assert.deepEqual(Object.keys(packs[locale]), Object.keys(pt), locale);
    for (const key of Object.keys(pt) as (keyof DeskCopy)[]) {
      const actual = packs[locale][key];
      const expected = pt[key];
      if (typeof expected === "string") {
        assert.equal(typeof actual, "string", `${locale}.${key}`);
        assert(String(actual).trim(), `${locale}.${key}`);
      } else {
        assert(Array.isArray(actual), `${locale}.${key}`);
        assert.equal(actual.length, expected.length, `${locale}.${key}`);
        assert(actual.flat().every((s) => typeof s === "string" && s.trim()), `${locale}.${key}`);
      }
      if (locale !== "en") assert.notDeepEqual(actual, en[key], `${locale}.${key} uses the English copy`);
    }
  }
});
