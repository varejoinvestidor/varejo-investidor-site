import { expect, test } from "@playwright/test";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";
import { PRIVATE_FAQ_PT } from "../src/private/faq/catalog";
import { PRIVATE_FAQ_ANSWER_LOCALES, privateFaqItems } from "../src/private/faq/resolve";
import { SELECT_FAQ_PT } from "../src/select/faq/catalog";
import { SELECT_FAQ_ANSWER_LOCALES, selectFaqItems } from "../src/select/faq/resolve";

test("Select and Private resolve every published locale without English fallback", async () => {
  for (const [catalog, resolver, covered] of [
    [SELECT_FAQ_PT, selectFaqItems, SELECT_FAQ_ANSWER_LOCALES],
    [PRIVATE_FAQ_PT, privateFaqItems, PRIVATE_FAQ_ANSWER_LOCALES],
  ] as const) {
    expect(covered).toEqual([...SUPPORTED_LOCALES]);
    const canonical = (await resolver("en")).items;
    for (const locale of SUPPORTED_LOCALES) {
      const result = await resolver(locale);
      expect(result.answerLocale, locale).toBe(locale);
      expect(result.items).toHaveLength(40);
      expect(new Set(result.items.map((item) => item.q.trim())).size).toBe(40);
      for (const [i, item] of result.items.entries()) {
        expect(item.slug).toBe(catalog[i].slug);
        expect(item.category).toBe(catalog[i].category);
        expect(item.q.trim().length).toBeGreaterThan(0);
        expect(item.a.trim().length).toBeGreaterThan(0);
        expect([...item.a].length).toBeLessThanOrEqual(600);
        if (locale !== "en") {
          expect(item.a, locale + ":" + item.slug).not.toBe(canonical[i].a);
        }
      }
    }
    expect((await resolver("unsupported-locale")).answerLocale).toBe("en");
  }
});
