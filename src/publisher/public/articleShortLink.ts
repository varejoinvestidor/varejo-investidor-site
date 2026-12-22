import { createHash } from "node:crypto";

const ARTICLE_PATH = /^\/(?:[a-z]{2,3}\/)?artigos\/[^/]+$/;
export function canonicalArticlePath(value: string, officialOrigin: string): string | null {
  try {
    const url = new URL(value, officialOrigin);
    if (url.origin !== officialOrigin || url.username || url.password) return null;
    const path = url.pathname.replace(/\/$/, "");
    if (!ARTICLE_PATH.test(path)) return null;
    const i = path.lastIndexOf("/");
    const slug = decodeURIComponent(path.slice(i + 1)).normalize("NFC");
    if (!slug || /[\/\\\u0000-\u001f\u007f]/.test(slug) || slug === "." || slug === "..") return null;
    return path.slice(0, i + 1) + encodeURIComponent(slug);
  } catch { return null; }
}
export function articleShortCode(path: string): string {
  return createHash("sha256").update(path, "utf8").digest("hex").slice(0, 14);
}
export function publicArticleShortIndex(urls: string[], origin: string): Record<string, string | null> {
  const index: Record<string, string | null> = {};
  for (const url of urls) {
    const path = canonicalArticlePath(url, origin);
    if (!path) continue;
    const code = articleShortCode(path);
    if (Object.hasOwn(index, code) && index[code] !== path) index[code] = null;
    else index[code] = path;
  }
  return index;
}

/** Only known public article records may enter the bundled short-link index. */
export function publishedArchiveShortPaths<T extends { status: string; date: string; title: string }>(
  posts: readonly T[], path: (post: T) => string, now = Date.now(),
): string[] {
  return [...new Set(posts.flatMap(post => {
    const time = Date.parse(post.date);
    return post.status === "published" && Number.isFinite(time) && time <= now && post.title.trim()
      ? [path(post)] : [];
  }))];
}
