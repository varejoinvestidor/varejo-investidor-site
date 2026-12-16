import test from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { articleChartLocale } from "./chartLocale";

test("English articles use English chart text and decimal formatting", () => {
  const copy = articleChartLocale("en-US");
  assert.equal(copy.unit, "Unit");
  assert.equal(copy.values, "Categories and values");
  assert.equal(copy.scroll, "Horizontally scrollable chart");
  assert.equal(copy.show(1250.5), "1,250.5");
});
test("Portuguese headings, labels, unit and fractional formatting are preserved", () => {
  const copy = articleChartLocale("pt-BR");
  assert.equal(copy.unit, "Unidade");
  assert.equal(copy.values, "Categorias e valores");
  assert.equal(copy.scroll, "Gráfico com rolagem horizontal");
  assert.equal(copy.show(1250.5), "1.250,5");
});
test("all article locales have complete copy and native number formatting; unknown locale falls back to English", () => {
  for (const locale of SUPPORTED_LOCALES) {
    const copy = articleChartLocale(locale);
    assert.ok(copy.unit && copy.scroll && copy.values && copy.show(-0.000000001));
    assert.equal(copy.dir, ["ar", "fa", "ur", "he"].includes(locale) ? "rtl" : "ltr");
  }
  assert.equal(articleChartLocale("unrecognized").unit, "Unit");
  assert.equal(articleChartLocale("fil-PH").unit, "Yunit");
  assert.equal(articleChartLocale("ar").show(1250.5), "١٬٢٥٠٫٥");
});
