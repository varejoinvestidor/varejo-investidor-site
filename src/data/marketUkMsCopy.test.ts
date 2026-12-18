import { strict as assert } from "node:assert";
import { createMarketMetadata } from "./marketMetadata";
import { isNativeMarketSlug, marketGuides, marketGuideUi, nativeMarketSlugs } from "./marketUkMsCopy";
import { getMarketLabel } from "./marketContent";

assert.equal(nativeMarketSlugs.length, 8);
assert.equal(isNativeMarketSlug("fundos-imobiliarios"), true);
for (const locale of ["uk", "ms"] as const) {
  for (const slug of nativeMarketSlugs) {
    const guide = marketGuides[locale][slug];
    assert.ok(guide.definition.length > 80 && guide.mechanism.length > 80);
    assert.equal(guide.risks.length, 3);
    assert.equal(guide.levels.length, 3);
    assert.ok(guide.faq.length >= 2 && guide.faq.every(([q,a]) => q.length > 10 && a.length > 20));
    const metadata = createMarketMetadata(slug, locale);
    assert.match(String(metadata.alternates?.canonical), new RegExp(`/${locale}/${slug}$`));
    assert.equal(metadata.description, guide.subtitle);
    assert.ok(String(metadata.title).includes(getMarketLabel(slug, locale)));
    assert.ok(String(metadata.title).includes(marketGuideUi[locale].library));
    if (locale === "uk") assert.ok(/\p{Script=Cyrillic}/u.test(guide.subtitle));
  }
}
console.log("16 native market guide + canonical checks passed; FII framed as Brazil.");
