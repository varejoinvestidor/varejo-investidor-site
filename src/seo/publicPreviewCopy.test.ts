import assert from "node:assert/strict";
import test from "node:test";
import { buildPageMetadata } from "../data/localeMetadata";
import { createMarketMetadata } from "../data/marketMetadata";
import { eliteReportPaths } from "../data/eliteReportPaths";
import { getPlatformPath, platformSlugs } from "../data/platformContent";
import { publicMarketSlugs } from "../data/marketContent";
import { localizedPath } from "../i18n/routing";
import { SUPPORTED_LOCALES } from "../i18n/locales";
import { previewTopics, publicPreviewCopy } from "./publicPreviewCopy";
import { shareLocale } from "./shareLocale";
import type { Metadata } from "next";

const pages = [
 "/", "/sinais", "/educacao", "/servicos", "/sobre", "/select", "/private", "/partners", "/nivel-formiga", "/nivel-lobo", "/nivel-harpia", "/eventos", "/canais-whatsapp", "/idioma", "/plataformas", "/ferramentas", "/ferramentas/ichimoku", "/ferramentas/painel-global", "/ferramentas/calculadora-forex", "/ferramentas/calculadora-juros-compostos", "/ferramentas/raio-x-carteira-global", "/ferramentas/calendario-economico",
];
function check(m: Metadata, path: string, locale: string) {
 assert.ok(m.description?.trim(), path);
 assert.equal(m.openGraph?.description, m.description, path);
 assert.equal(m.twitter?.description, m.description, path);
 assert.equal(m.openGraph?.locale, shareLocale(locale), path);
 assert.equal(m.openGraph?.url, 'https://www.varejoinvestidor.com'+path, path);
}
for (const locale of SUPPORTED_LOCALES) {
 test(`${locale}: public metadata stays in the linked language and address`, () => {
  assert.ok(Object.values(previewTopics(locale)).every((topic) => topic?.trim()));
  for (const base of pages) {
    const path=localizedPath(base,locale);
    check(buildPageMetadata(path,locale), path,locale);
  }
  for (const slug of publicMarketSlugs) check(createMarketMetadata(slug,locale),localizedPath('/'+slug,locale),locale);
  for (const slug of platformSlugs) {
    const path=getPlatformPath(locale,slug);
    check(buildPageMetadata(path,locale),path,locale);
  }
  const report=eliteReportPaths[locale];
  const actual=buildPageMetadata(report,locale);
  check(actual,report,locale);
  assert.equal(actual.description, publicPreviewCopy('/relatorio-elite',locale)?.description);
 });
}

test("German tools use distinct German summaries instead of a generic translation fallback", () => {
 const descriptions = pages.filter(p=>p.startsWith("/ferramentas")).map(p=>buildPageMetadata(localizedPath(p, "de"), "de").description);
 const examples = ["Positionsgröße", "Kaufkraft", "Konzentration", "Wolke", "Diagrammen", "Zinsentscheide"];
 assert.equal(new Set(descriptions).size, descriptions.length);
 for (const example of examples) assert.ok(descriptions.some(row=>row?.includes(example)),example);
});
