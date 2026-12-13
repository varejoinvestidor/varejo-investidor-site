import test from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { complementCopy } from "./articleComplementCopy";
import { getArticleComplements, editorialComplementCoverage, normalizeFeatureHeading } from "./articleComplements";
import { combineEditorialFx, parseEditorialRate } from "./editorialFx";

const doc = (...headings: string[]) => ({
  type: "doc", content: headings.map((text) => ({ type: "heading", content: [{ type: "text", text }] })),
});
test("MFO and India only use confirmed canonical slugs and published anchors", () => {
  assert.deepEqual(getArticleComplements("pt", "a-arquitetura-de-um-multi-family-office", doc(
    "2. A arquitetura: sete camadas de organização patrimonial", "3. O que os dados internacionais revelam?",
  )), [{ id: "mfo-layers", language: "pt", heading: "3. O que os dados internacionais revelam?" }]);
  const fr = getArticleComplements("fr", "inde-la-nouvelle-frontiere-du-capital-mondial", doc(
    "Les risques qui peuvent altérer la trajectoire", "La croissance économique ne signifie pas une appréciation automatique",
  ));
  assert.equal(fr[0].id, "india-fx");
  assert.equal(getArticleComplements("fr", "india-a-nova-fronteira-do-capital-global", doc()).length, 0);
  assert.equal(getArticleComplements("pt", "a-arquitetura-de-um-multi-family-office", doc(
    "3. O que os dados internacionais revelam?", "2. A arquitetura: sete camadas de organização patrimonial",
  )).length, 0);
  assert.equal(getArticleComplements("pt", "a-arquitetura-de-um-multi-family-office", doc(
    "2. A arquitetura: sete camadas de organização patrimonial", "3. O que os dados internacionais revelam?", "3. O que os dados internacionais revelam?",
  )).length, 0);
  assert.equal(getArticleComplements("en", "a-arquitetura-de-um-multi-family-office", doc()).length, 0);
  assert.equal(normalizeFeatureHeading("  2.\u00a0Risque\u202f?  "), "2. Risque ?");
});
test("record audits every supported language and never borrows the Portuguese dictionary", () => {
  assert.deepEqual(editorialComplementCoverage.map((x) => x.language), [...SUPPORTED_LOCALES]);
  assert.equal(editorialComplementCoverage.length, 22);
  assert.equal(complementCopy.ar, undefined);
  assert.equal(editorialComplementCoverage.find(({ language }) => language === "en")?.dictionaryComplete, true);
  assert.deepEqual(editorialComplementCoverage.find(({ language }) => language === "en")?.approvedRoutes, []);
  for (const c of Object.values(complementCopy)) {
    assert.equal(c?.layers.length, 7);
    assert.ok(c?.layers.every((layer) => layer.length === 3 && layer.every((item) => item.trim())));
  }
});
test("compounding produces +1.2%, not +2%; boundaries, separators and localized digits are safe", () => {
  const fx = combineEditorialFx(10, -8);
  assert.ok(fx);
  assert.ok(Math.abs(fx.returnRate - 1.2) < 1e-9);
  assert.ok(Math.abs(fx.end - 101.2) < 1e-9);
  assert.deepEqual(combineEditorialFx(-100, 300), { assetFactor: 0, currencyFactor: 4, returnRate: -100, end: 0 });
  assert.equal(combineEditorialFx(300, 300)?.returnRate, 1500);
  assert.equal(combineEditorialFx(-101, 0), null);
  assert.equal(combineEditorialFx(NaN, 0), null);
  for (const s of ["", "-", "NaN", "201,3.2", "1000", "1e2", "301", "12 34"]) assert.equal(parseEditorialRate(s), null);
  assert.equal(parseEditorialRate("−8,25"), -8.25);
  assert.equal(parseEditorialRate("؜-٨٫٢٥"), -8.25);
  assert.equal(parseEditorialRate("१०.२"), 10.2);
  assert.equal(parseEditorialRate("１０．２"), 10.2);
});
