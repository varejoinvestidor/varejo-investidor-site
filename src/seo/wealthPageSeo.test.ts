import assert from "node:assert/strict";
import test from "node:test";
import { buildPageMetadata } from "../data/localeMetadata";
import { SUPPORTED_LOCALES } from "../i18n/locales";
import { localizedPath } from "../i18n/routing";
import { wealthPageSeo } from "./wealthPageSeo";

for (const path of ["/select", "/private"] as const) {
  test(`${path}: all public URLs get page-specific descriptions in their own language`, () => {
    const descriptions = new Set<string>();
    for (const locale of SUPPORTED_LOCALES) {
      const url = localizedPath(path, locale);
      const metadata = buildPageMetadata(url, locale);
      const expected = wealthPageSeo(path, locale)!;
      assert.equal(metadata.description, expected.description);
      assert.equal(metadata.openGraph?.description, expected.description);
      assert.equal(metadata.twitter?.description, expected.description);
      assert.match(String(metadata.openGraph?.url), new RegExp(`${url}$`));
      assert.equal(metadata.alternates?.canonical, url);
      assert.ok(!descriptions.has(expected.description), `Duplicate text for ${locale}`);
      descriptions.add(expected.description);
    }
    assert.equal(descriptions.size, 22);
  });
}

test("the German previews use natural German and distinguish the two products", () => {
  assert.match(buildPageMetadata("/de/select", "de").description ?? "", /automatisierter Handelsausführung/);
  assert.match(buildPageMetadata("/de/private", "de").description ?? "", /monatlichen Berichten/);
});
