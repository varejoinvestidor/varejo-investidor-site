import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { aggregateDashboardPages, parseDashboardCounts } from "../src/publisher/admin/dashboardCounts";
import { mediaBannerCtr, readMediaReportCounts, parseMediaReportCounts } from "../src/publisher/articles/report-counts";
import { collectCatalogPages } from "../src/publisher/public/catalog-pagination";
import { toHubArticle } from "../src/publisher/public/hub-projection";
import { buildPortalFeed, PORTAL_FEED_PAGE_SIZE } from "../src/publisher/portal/feed";
import { emptyArticleVideos } from "../src/publisher/types/video";
import type { PublicArticleSummary } from "../src/publisher/public/types";

const file = (relative: string) => readFileSync(new URL(`../${relative}`, import.meta.url), "utf8");

test("aggregate RPC parses exact bigint-safe values, refuses missing/error-shaped totals", () => {
  assert.deepEqual(parseDashboardCounts([{ published: "1203", draft: 4, review: 2, scheduled: 3, views: "12345678" }]), { published: 1203, draft: 4, review: 2, scheduled: 3, views: 12345678 });
  assert.equal(parseDashboardCounts([]), null);
  assert.equal(parseDashboardCounts([{ published: 1, draft: 0, review: 0, scheduled: 0, views: null }]), null);
  assert.equal(parseDashboardCounts([{ published: 1, draft: 0, review: 0, scheduled: 0, views: "9007199254740992" }]), null);
});

test("legacy dashboard sums every visible row, even under a provider cap below requested size", async () => {
  const statuses = ["published", "draft", "review", "scheduled", "archived"];
  const rows = Array.from({ length: 1367 }, (_, i) => ({ id: String(i + 1).padStart(8, "0"), status: statuses[i % 5], view_count: i + 10 }));
  let calls = 0;
  const value = await aggregateDashboardPages(async (after, size) => {
    calls++;
    return rows.filter(row => after === null || row.id > after).slice(0, Math.min(size, 131));
  });
  assert.equal(value?.views, rows.reduce((sum, row) => sum + row.view_count, 0));
  for (const status of statuses.slice(0, 4) as ["published", "draft", "review", "scheduled"]) assert.equal(value?.[status], rows.filter(row => row.status === status).length);
  assert.equal(calls, Math.ceil(rows.length / 131) + 1);
  assert.equal(await aggregateDashboardPages(async () => rows.slice(0, 1)), null);
  assert.equal(await aggregateDashboardPages(async (after) => { if (after) throw Error("origin"); return rows.slice(0, 1); }), null);
});

test("exact report count includes >5000 events and reports missing metrics as N/D", async () => {
  const totals = { banner_impression: 20000, banner_click: 1400, play_click: 6420, video_impression: 0 };
  const counts = await readMediaReportCounts(async kind => ({ count: totals[kind], error: null }));
  assert.deepEqual(counts, totals);
  assert.deepEqual(parseMediaReportCounts([{ ...totals, banner_impression: "20000" }]), totals);
  assert.equal(parseMediaReportCounts([{ ...totals, banner_click: null }]).banner_click, null);
  assert.equal(mediaBannerCtr(counts), "7.0%");
  const partial = await readMediaReportCounts(async kind => ({ count: totals[kind], error: kind === "banner_click" ? "offline" : null }));
  assert.equal(partial.banner_click, null);
  assert.equal(partial.banner_impression, 20000);
  assert.equal(mediaBannerCtr(partial), "N/D");
  assert.equal(mediaBannerCtr({ ...counts, banner_impression: 0 }), "sem base");
});

test("public catalog/route/sitemap paging uses same response exact total and preserves all records", async () => {
  const rows = Array.from({ length: 1367 }, (_, i) => ({ key: `article-${i}`, published: "2026-12-22T00:00:00Z" }));
  const offsets: number[] = [];
  const result = await collectCatalogPages(async (from, size) => {
    offsets.push(from);
    return { rows: rows.slice(from, from + Math.min(size, 135)), total: from === 0 ? rows.length : null };
  }, row => row.key, 400);
  assert.deepEqual(result, rows);
  assert.equal(offsets.length, Math.ceil(rows.length / 135));
  let smallCalls = 0;
  assert.deepEqual(await collectCatalogPages(async () => { smallCalls++; return { rows: rows.slice(0, 57), total: 57 }; }, row => row.key), rows.slice(0, 57));
  assert.equal(smallCalls, 1);
  await assert.rejects(collectCatalogPages(async () => ({ rows: rows.slice(0, 2) }), row => row.key), /pagination repeated/);
  await assert.rejects(collectCatalogPages(async (from) => ({ rows: from === 0 ? rows.slice(0, 2) : [], total: 3 }), row => row.key), /Incomplete/);
});

test("hub transport retains all fields for category/search/load more while dropping SEO-only detail", () => {
  const rows: PublicArticleSummary[] = Array.from({ length: 19 }, (_, i) => ({ id: `id-${i}`, language: "ja", slug: `qa-${i}`, title: `日本語 ${i}`, subtitle: "テスト", excerpt: "市場", cover_image: "/images/cover.webp", published_at: "2026-12-20T00:00:00Z", updated_at: "2026-12-22T00:00:00Z", featured: false, category_id: "cat", category_slug: "finance", category_name: "Finanças", author_name: "Autor", readingMinutes: 9, seo_title: "SEO only", seo_description: "SEO desc", videos: emptyArticleVideos() }));
  const cards = rows.map(toHubArticle);
  assert.equal(cards.length, 19);
  for (const [i, card] of cards.entries()) {
    assert.equal(card.slug, rows[i].slug); assert.equal(card.category_name, rows[i].category_name); assert.equal(card.published_at, rows[i].published_at);
    assert.equal("seo_title" in card, false); assert.equal("updated_at" in card, false); assert.equal("author_name" in card, false);
  }
  assert.equal(cards.filter(card => card.category_name === "Finanças" && card.excerpt.includes("市場")).length, 19);
  const first = buildPortalFeed({ articles: cards, visible: PORTAL_FEED_PAGE_SIZE, language: "ja" });
  const expanded = buildPortalFeed({ articles: cards, visible: 19, language: "ja" });
  assert.equal(first.length, 9); assert.equal(expanded.length, 19); assert.deepEqual(expanded.slice(0, 9), first);
});

test("session cache is request-render only; report filters and count SQL remain permission-safe", () => {
  const server = file("src/publisher/supabase/server.ts");
  assert.match(server, /getPublisherPageSession = cache\(getPublisherSession\)/);
  assert.doesNotMatch(server, /unstable_cache|new Map\(/);
  assert.match(server, /supabase\.auth\.getUser\(/);
  const actions = file("src/publisher/articles/actions.ts");
  assert.match(actions, /requireStaff\(readOnly = false\)/);
  const report = file("app/admin/(protected)/artigos/relatorios/page.tsx");
  assert.match(report, /await requirePublisherManagerRenderPage\(\)/);
  assert.match(report, /count: "exact", head: true/);
  assert.match(report, /\.gte\("created_at", since\)/);
  assert.match(report, /\.eq\("language", searchParams.language\)/);
  assert.match(report, /\.eq\("device", searchParams.device\)/);
  assert.doesNotMatch(report, /limit\(5000\)/);
  const migration = file("supabase/migrations/20261226222500_publisher_dashboard_counts.sql");
  assert.match(migration, /security invoker/i); assert.doesNotMatch(migration, /security definer/i);
  assert.match(migration, /public\.is_publisher_staff\(\)/); assert.match(migration, /revoke all .+ from public, anon/i);
  assert.match(migration, /sum\(a\.view_count\)/i);
  assert.match(migration, /grant execute .+ to authenticated/i);
  assert.match(migration, /revoke all on function public\.publisher_article_media_counts\(timestamptz, text, text\) from public, anon, authenticated/i);
  assert.match(migration, /grant execute on function public\.publisher_article_media_counts\(timestamptz, text, text\) to service_role/i);
});
