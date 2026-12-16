import { test } from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LOCALES } from "../i18n/locales";
import { archiveCopyFor, archiveListCopyFor } from "./archiveCopy";

test("archive labels are complete and do not use English fallback in supported locales", () => {
  const baseline = archiveCopyFor("en");
  const baselineList = archiveListCopyFor("en");
  for (const locale of SUPPORTED_LOCALES) {
    const copy = archiveCopyFor(locale);
    const list = archiveListCopyFor(locale);
    assert.ok(Object.values(copy).every(Boolean), locale);
    assert.ok(Object.values(list).every(Boolean), locale);
    assert.match(list.showing, /\{shown\}/, locale);
    assert.match(list.showing, /\{total\}/, locale);
    assert.match(list.remaining, /\{remaining\}/, locale);
    if (locale === "en") continue;
    for (const key of ["title", "intro", "archive", "heatmapNote", "noYearReport"] as const) {
      assert.notEqual(copy[key], baseline[key], `${locale}:${key}`);
    }
    assert.notEqual(list.title, baselineList.title, locale);
  }
});
