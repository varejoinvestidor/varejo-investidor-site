import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogCdnFreshSeconds, PUBLISHER_CATALOG_RECOVERY_AFTER_SECONDS, classifyCatalogSnapshot, publicCatalogImage } from "./catalog-cache-policy";

const site = "https://www.varejoinvestidor.com";
const storage = "https://project.supabase.co";

test("public snapshots allow local media and known unsigned public storage", () => {
  for (const src of ["/banners/editorial.webp", `${site}/images/cover.webp`, `${storage}/storage/v1/object/public/media/cover.webp`]) {
    assert.equal(publicCatalogImage(src, site, storage), src);
  }
});

test("public snapshots do not retain signed, authenticated, credentialed, or unknown URLs", () => {
  for (const src of [
    "/banners/../admin/secret",
    "/banners/%2e%2e/admin/secret",
    "//outside.test/banners/cover.webp",
    `${storage}/storage/v1/object/sign/media/cover.webp?token=private`,
    `${storage}/storage/v1/object/authenticated/media/cover.webp`,
    "https://user:pass@www.varejoinvestidor.com/images/cover.webp",
    "https://unknown.supabase.co/storage/v1/object/public/media/cover.webp",
    "https://www.varejoinvestidor.com/images/cover.webp?token=secret",
  ]) assert.equal(publicCatalogImage(src, site, storage), null, src);
});

test("snapshot age distinguishes current, stale and expired without inventing freshness", () => {
  const capturedAt = "2026-12-08T00:00:00Z";
  const capturedMs = Date.parse(capturedAt);
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs - 1), "unavailable");
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs + 299_999), "current");
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs + 300_000), "snapshot");
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs + 3_599_999), "snapshot");
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs + 3_600_000), "snapshot");
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs + 86_399_999), "snapshot");
  assert.equal(classifyCatalogSnapshot(capturedAt, capturedMs + 86_400_000), "unavailable");
  assert.equal(classifyCatalogSnapshot("invalid", capturedMs), "unavailable");
});

test("a verified response cannot remain fresh past its remaining age", () => {
  const at = "2026-12-26T21:57:05.453Z";
  const base = Date.parse(at);
  assert.equal(catalogCdnFreshSeconds(at,base),60);
  assert.equal(catalogCdnFreshSeconds(at,base+280000),20);
  assert.equal(catalogCdnFreshSeconds(at,base+300000),0);
  assert.equal(catalogCdnFreshSeconds(at,base+600000),0);
  assert.equal(catalogCdnFreshSeconds(null,base),0);
  assert.equal(PUBLISHER_CATALOG_RECOVERY_AFTER_SECONDS,600);
});
