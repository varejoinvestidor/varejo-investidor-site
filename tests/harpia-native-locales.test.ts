import assert from "node:assert/strict";
import { test } from "node:test";
import { getNativeHarpiaLocale, getNativeLevelLocale } from "../src/data/nativeLevelLocale";

test("Harpia FR/DE/IT has a full local syllabus, practice and scenarios without changing native checkout policy", () => {
  const labels = {
    fr: ["Niveau Harpie", "Structurez", "liquidités"],
    de: ["Harpy-Stufe", "Planen", "liquiden"],
    it: ["Livello Harpia", "Struttura", "liquidità"],
  } as const;
  for (const locale of ["fr", "de", "it"] as const) {
    const copy = getNativeHarpiaLocale(locale);
    assert.ok(copy);
    assert.equal(copy.title, labels[locale][0]);
    assert.ok(copy.editorial.headline.startsWith(labels[locale][1]));
    assert.ok(copy.editorial.caseTitle.includes(labels[locale][2]));
    assert.equal(copy.stages.length,5);
    assert.equal(copy.editorial.outcomes.length,5);
    assert.equal(copy.editorial.caseSteps.length,3);
    assert.equal(copy.reality.cases.length,4);
    assert.equal(copy.architecture.layers.length,4);
    assert.match(copy.editorial.caseSteps[0][1], /65 ?%.*90 ?%/u);
    assert.equal(getNativeLevelLocale(locale),null, "The legacy pack also governs commercial gating");
  }
  for (const locale of ["pt","en","es","hi","ar","bn","ms","uk","zz"]) {
    assert.equal(getNativeHarpiaLocale(locale),null);
  }
  assert.ok(getNativeLevelLocale("ms"));
  assert.ok(getNativeLevelLocale("uk"));
});
