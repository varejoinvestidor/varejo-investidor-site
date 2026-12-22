import type { InsightPost } from "../../data/insights/types";
import { publicCatalogImage } from "./catalog-cache-policy";
import { validateChart, validateInlineBanner, CHART_NODE, INLINE_BANNER_NODE, type ChartData } from "../blocks/editorialBlocks";
import { parseYouTubeVideoId } from "../editor/youtubeEmbed";
import type { PublicArticleDetail } from "./types";
import { articleShortCode, canonicalArticlePath } from "./articleShortLink";

export const READER_VERSION = 1;
const LIMIT = 180;
export type Run = { text: string; bold?: true; italic?: true; underline?: true; strike?: true; code?: true; href?: string };
export type ReaderVideo = { provider: "youtube"; id: string };
export type ReaderBlock =
  | { type: "paragraph"; runs: Run[] }
  | { type: "heading"; level: 2 | 3; runs: Run[] }
  | { type: "quote"; runs: Run[]; cite?: string }
  | { type: "list"; ordered: boolean; items: Run[][] }
  | { type: "table"; headers: string[]; rows: string[][]; caption?: string }
  | { type: "image"; src: string; alt: string; caption?: string; href?: string }
  | ({ type: "video" } & ReaderVideo)
  | ({ type: "chart" } & ChartData)
  | { type: "divider" };
export type ArticleReader = {
  language: string; slug: string; title: string; subtitle: string; excerpt: string; author: string; category: string | null;
  coverImage: string | null; publishedAt: string; updatedAt: string | null; url: string; shortUrl?: string; readingMinutes: number;
  video: ReaderVideo | null; blocks: ReaderBlock[];
};
type Tip = { type?: unknown; text?: unknown; attrs?: Record<string, unknown>; content?: unknown; marks?: unknown };
const obj = (x: unknown): Tip => x && typeof x === "object" && !Array.isArray(x) ? x as Tip : {};
const items = (x: unknown) => Array.isArray(x) ? x.slice(0, LIMIT).map(obj) : [];
const text = (value: unknown, cap = 20_000) => typeof value === "string" ? value.slice(0, cap).replace(/\u0000/g, "") : "";
const brief = (x: unknown) => text(x, 500).trim();
const visible = (value: string): Run[] => value.trim() ? [{ text: value }] : [];
const formats = { bold: "bold", italic: "italic", underline: "underline", strike: "strike", code: "code" } as const;

export function readerLink(raw: unknown, origin: string) {
  if (typeof raw !== "string" || raw.length > 2000 || /[\u0000-\u0020\u007f\\]/.test(raw) || raw.startsWith("//") || /^\/%(?:2f|5c)/i.test(raw)) return undefined;
  if (!raw.startsWith("/") && !/^https:\/\//i.test(raw)) return undefined;
  try {
    const href = new URL(raw, origin);
    if (href.protocol !== "https:" || href.username || href.password ||
      [...href.searchParams.keys()].some(key => /^(?:token|access_token|refresh_token|apikey|api_key|signature|jwt|secret|x-amz-.+)$/i.test(key))) return undefined;
    return href.href;
  } catch { return undefined; }
}

function stableImage(raw: unknown, origin: string, storage?: string) {
  const out = publicCatalogImage(typeof raw === "string" ? raw : null, origin, storage);
  return out ? new URL(out, origin).href : null;
}
function video(raw: unknown): ReaderVideo | null {
  const id = typeof raw === "string" && parseYouTubeVideoId(raw);
  return id ? { provider: "youtube", id } : null;
}

function inline(node: Tip, origin: string, depth = 0): Run[] {
  if (depth >= 6) return [];
  if (node.type === "hardBreak") return [{ text: "\n" }];
  if (node.type === "text") {
    const value = text(node.text);
    if (!value) return [];
    const run: Run = { text: value };
    for (const mark of items(node.marks)) {
      if (mark.type === "link") {
        const href = readerLink(mark.attrs?.href, origin);
        if (href) run.href = href;
      }
      if (typeof mark.type === "string" && Object.hasOwn(formats, mark.type)) {
        run[formats[mark.type as keyof typeof formats]] = true;
      }
    }
    return [run];
  }
  if (node.type !== "paragraph" && node.type !== "heading" && node.type !== "blockquote" && node.type !== "listItem" &&
      node.type !== "tableCell" && node.type !== "tableHeader" && node.type !== "bulletList" && node.type !== "orderedList" && node.type !== "codeBlock") return [];
  const joinWithBreak = node.type === "listItem" || node.type === "blockquote" || node.type === "tableCell" || node.type === "tableHeader";
  return items(node.content).flatMap((child, index) => [
    ...(index && joinWithBreak ? [{ text: "\n" }] : []),
    ...inline(child, origin, depth + 1),
  ]).slice(0, LIMIT);
}

function table(node: Tip, origin: string): ReaderBlock | null {
  const rowNodes = items(node.content).filter(n => n.type === "tableRow").slice(0, 40);
  const cells = rowNodes.map(n => items(n.content).filter(c => c.type === "tableCell" || c.type === "tableHeader").slice(0, 12));
  const data = cells.map(cs => cs.map(c => brief(inline(c, origin).map(r => r.text).join(""))));
  const hasHeader = cells[0]?.some(c => c.type === "tableHeader");
  return data.length && data[0].length ? { type: "table", headers: hasHeader ? data[0] : [], rows: hasHeader ? data.slice(1) : data } : null;
}

export function blocksFromPublisher(content: unknown, origin: string, storage?: string): ReaderBlock[] {
  const doc = obj(content);
  if (doc.type !== "doc") return [];
  return items(doc.content).flatMap((node): ReaderBlock[] => {
    if (node.type === "paragraph" || node.type === "heading" || node.type === "blockquote" || node.type === "codeBlock") {
      const runs = inline(node, origin);
      if (!runs.length) return [];
      if (node.type === "heading") return [{ type: "heading", level: node.attrs?.level === 3 ? 3 : 2, runs }];
      if (node.type === "blockquote") return [{ type: "quote", runs }];
      return [{ type: "paragraph", runs }];
    }
    if (node.type === "horizontalRule") return [{ type: "divider" }];
    if (node.type === "bulletList" || node.type === "orderedList") return [{ type: "list", ordered: node.type === "orderedList", items: items(node.content).filter(n => n.type === "listItem").map(n => inline(n, origin)).filter(s => s.length) }];
    if (node.type === "table") { const out = table(node, origin); return out ? [out] : []; }
    if (node.type === "youtube") { const embed = video(node.attrs?.src); return embed ? [{ type: "video", ...embed }] : []; }
    if (node.type === CHART_NODE) { const data = validateChart(node.attrs?.data); return data ? [{ type: "chart", ...data }] : []; }
    if (node.type === INLINE_BANNER_NODE) {
      const banner = validateInlineBanner(node.attrs?.data); const src = stableImage(banner?.image, origin, storage);
      return banner && src ? [{ type: "image", src, alt: banner.alt, href: readerLink(banner.href, origin) }] : [];
    }
    if (node.type === "image") {
      const src = stableImage(node.attrs?.src, origin, storage);
      return src ? [{ type: "image", src, alt: brief(node.attrs?.alt), caption: brief(node.attrs?.title) || undefined }] : [];
    }
    return [];
  });
}

export function blocksFromArchive(post: InsightPost, origin: string, storage?: string) {
  if (!post.blocks.length) return post.content.slice(0, LIMIT).map((v): ReaderBlock => ({ type: "paragraph", runs: visible(text(v)) }));
  return post.blocks.slice(0, LIMIT).flatMap((block): ReaderBlock[] => {
    switch (block.type) {
      case "heading": return [{ type: "heading", level: block.level === 3 ? 3 : 2, runs: visible(text(block.text)) }];
      case "paragraph": return [{ type: "paragraph", runs: visible(text(block.text)) }];
      case "quote": return [{ type: "quote", runs: visible(text(block.text)), cite: brief(block.cite) || undefined }];
      case "persona": return [{ type: "quote", runs: visible(text(block.text)), cite: brief(block.title) || undefined }];
      case "list": return [{ type: "list", ordered: Boolean(block.ordered), items: block.items.slice(0, LIMIT).map(v => visible(text(v))) }];
      case "table": return [{ type: "table", headers: block.headers.slice(0,12).map(brief), rows: block.rows.slice(0,40).map(r=>r.slice(0,12).map(brief)), caption: brief(block.caption) || undefined }];
      case "figure": {
        const src = stableImage(block.src, origin, storage);
        return src ? [{ type: "image", src, alt: brief(block.alt), caption: brief(block.caption) || undefined }] : [];
      }
      case "scene": return [{ type: "heading", level: 3, runs: visible(brief(block.title)) }, { type: "paragraph", runs: visible(text(block.summary)) }];
    }
  });
}

export function publishedAt(date: unknown, now = Date.now()): date is string {
  return typeof date === "string" && Number.isFinite(Date.parse(date)) && Date.parse(date) <= now;
}

function updated(value: unknown): string | null {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : null;
}
export function publisherReader(row: PublicArticleDetail, url: string, origin: string, storage?: string): ArticleReader | null {
  if (!publishedAt(row.published_at) || !brief(row.title)) return null;
  const canonical = canonicalArticlePath(url, origin);
  const shortUrl = canonical ? new URL(`/a/${articleShortCode(canonical)}`, origin).href : undefined;
  const mainVideo = row.videos.top_enabled === false ? null : video(row.videos.primary === "vertical" ? row.videos.vertical : row.videos.horizontal) ??
    video(row.videos.horizontal) ?? video(row.videos.vertical);
  return {
    language: row.language, slug: row.slug, title: brief(row.title), subtitle: brief(row.subtitle), excerpt: text(row.excerpt, 3000),
    author: brief(row.author_name), category: brief(row.category_name) || null, coverImage: stableImage(row.cover_image, origin, storage),
    publishedAt: row.published_at, updatedAt: updated(row.updated_at), url, shortUrl,
    readingMinutes: Number.isFinite(row.readingMinutes) ? Math.max(0, Math.min(240, Math.round(row.readingMinutes))) : 0,
    video: mainVideo, blocks: blocksFromPublisher(row.content, origin, storage),
  };
}
/** Read the one decimal integer in a localized duration label, without estimating new minutes. */
function archiveLabelMinutes(label: string): number {
  const input = label.replace(/\p{Cf}/gu, "");
  const numbers = [...input.matchAll(/\p{Nd}+/gu)];
  if (numbers.length !== 1) return 0;
  const { index, 0: digits } = numbers[0];
  if (/[-−]\s*$/u.test(input.slice(0, index))) return 0;
  let minutes = 0;
  for (const digit of digits) {
    const code = digit.codePointAt(0)!;
    let first = code;
    // Decimal code-point sets are ordered 0–9 (some sets are adjacent).
    while (first > 0 && /\p{Nd}/u.test(String.fromCodePoint(first - 1))) first--;
    minutes = Math.min(240, minutes * 10 + (code - first) % 10);
  }
  return minutes;
}

export function archiveReader(post: InsightPost, requested: string, url: string, category: string, origin: string, storage?: string): ArticleReader | null {
  if (post.locale !== requested || post.status !== "published" || !publishedAt(post.date) || !brief(post.title)) return null;
  const reading = archiveLabelMinutes(post.readingTime);
  const canonical = canonicalArticlePath(url, origin);
  const shortUrl = canonical ? new URL(`/a/${articleShortCode(canonical)}`, origin).href : undefined;
  return {
    language: post.locale, slug: post.slug, title: brief(post.title), subtitle: brief(post.subtitle), excerpt: text(post.description, 3000),
    author: brief(post.author), category: brief(category) || null, coverImage: stableImage(post.image, origin, storage), publishedAt: post.date,
    updatedAt: updated(post.dateModified), url, shortUrl, readingMinutes: reading,
    video: null, blocks: blocksFromArchive(post, origin, storage),
  };
}
