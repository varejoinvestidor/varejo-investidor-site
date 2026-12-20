import assert from "node:assert/strict";
import { test } from "node:test";
import { galleryVideos, type GalleryCandidate } from "./gallery";
const now = Date.parse("2026-12-20T12:00:00Z");
const make = (key: string, patch: Partial<GalleryCandidate> = {}) => ({
  id: key, source_url: `https://www.youtube.com/watch?v=${key.padStart(11, "0")}`, language: "pt", format: "horizontal",
  platform: "youtube", title: key, status: "published", pinned: false, show_in_gallery: true, ...patch,
} as GalleryCandidate);
test("never auto-publishes historical, drafts, other locales or expired rows", () => {
  const good = make("good");
  assert.deepEqual(galleryVideos([
    make("a", { show_in_gallery: undefined }), make("b", { show_in_gallery: false }), make("c", { language: "en" }),
    make("d", { starts_at: "2099-01-01" }), make("e", { ends_at: "2026-12-20T12:00:00Z" }),
    make("f", { status: "draft" }), make("g", { starts_at: "bad" }), make("h", { pinned: true }),
    make("i", { source_url: "https://example.com.invalid/watch?v=0000000000i" }), good,
  ], [], "pt", now).map((row) => row.id), ["good"]);
});
test("deduplicates with top slots and short/watch aliases; limits 4 per format", () => {
  const pin = make("pin", { pinned: true });
  const alias = make("different", { source_url: "https://youtu.be/00000000pin" });
  const rows = [alias, ...Array.from({ length: 6 }, (_, i) => make(`h${i}`)),
    ...Array.from({ length: 6 }, (_, i) => make(`v${i}`, { format: "vertical" }))];
  const out = galleryVideos(rows, [pin], "pt", now);
  assert.equal(out.length, 8);
  assert.equal(out.filter((row) => row.format === "vertical").length, 4);
  assert.ok(out.every((row) => row.id !== alias.id && !("show_in_gallery" in row)));
});
