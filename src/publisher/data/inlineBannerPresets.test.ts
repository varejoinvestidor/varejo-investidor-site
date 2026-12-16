import test from "node:test";
import assert from "node:assert/strict";
import { INLINE_BANNER_NODE, INLINE_BANNER_PRESETS, inlineBannerPresetsInContent, validateInlineBanner } from "../blocks/editorialBlocks";
import { inlineBannerPresetInfo, resolveInlineBanner } from "./inlineBannerPresets";

test("built-in templates only include the six institutional banners", () => {
  assert.deepEqual(INLINE_BANNER_PRESETS, ["formiga", "lobo", "elite", "educacao", "select", "private"]);
  for (const preset of INLINE_BANNER_PRESETS) {
    const info = inlineBannerPresetInfo(preset, "pt");
    assert.match(info.image, /^\/banners\/artes\//);
    assert.ok(validateInlineBanner(info));
  }
});

test("Lobo targets the article locale, with fallback noted where applicable", () => {
  assert.equal(inlineBannerPresetInfo("lobo", "fr-FR").href, "https://whatsapp.com/channel/0029VbEwDlHEVccQDkyeio0s");
  assert.equal(inlineBannerPresetInfo("lobo", "it").href, "https://whatsapp.com/channel/0029Vb9rGNtGZNCuhZIj6L1P");
  assert.equal(inlineBannerPresetInfo("lobo", "pl").channelDestination, "en");
  assert.equal(inlineBannerPresetInfo("select", "es").href, "/es/select");
  assert.match(inlineBannerPresetInfo("educacao", "fil").href, /^\/fil\//);
});

test("old nodes round-trip; invalid and duplicate native preset references are ignored", () => {
  const original = { image: "/banners/custom.webp", alt: "Banner personalizado", href: "/acoes" };
  assert.deepEqual(validateInlineBanner(original), original);
  assert.equal(validateInlineBanner({ ...original, href: "//evil.example" }), null);
  assert.equal(validateInlineBanner({ ...original, href: "https://u:p@example.com" }), null);
  assert.equal(validateInlineBanner({ ...original, preset: "fxpro" })?.preset, undefined);
  const saved = validateInlineBanner({ ...original, preset: "lobo", scale: 75 });
  assert.ok(saved);
  assert.equal(saved.scale, 75);
  const localized = resolveInlineBanner(saved, "fr");
  assert.equal(localized.alt, original.alt);
  assert.equal(localized.href, inlineBannerPresetInfo("lobo", "fr").href);
  const doc = { type: "doc", content: [
    { type: INLINE_BANNER_NODE, attrs: { data: saved } },
    { type: "blockquote", content: [{ type: INLINE_BANNER_NODE, attrs: { data: saved } }] },
    { type: INLINE_BANNER_NODE, attrs: { data: { ...saved, preset: "elite", image: "" } } },
  ] };
  assert.deepEqual([...inlineBannerPresetsInContent(doc)], ["lobo"]);
});
