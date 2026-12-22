import assert from "node:assert/strict";
import test from "node:test";
import { articleShortCode, canonicalArticlePath, publicArticleShortIndex, publishedArchiveShortPaths } from "../src/publisher/public/articleShortLink";
const origin = "https://www.varejoinvestidor.com";
const publicPt = "/artigos/forex-ouro-e-petroleo";
const publicTh = "/th/artigos/บทเรียน";
const publisherOnly = "/en/artigos/published-in-db";
const date = "2026-01-01";
const now = Date.parse("2026-02-01");
test("adds canonical published PT and TH archive paths while preserving a Publisher-only alias", () => {
  const posts = [
    { status: "published", date, title: "PT", path: publicPt },
    { status: "published", date, title: "TH", path: publicTh },
    { status: "draft", date, title: "Draft", path: "/artigos/not-public" },
    { status: "published", date: "2027-01-01", title: "Future", path: "/artigos/future" },
    { status: "published", date: "invalid", title: "No date", path: "/artigos/no-date" },
    { status: "published", date, title: " ", path: "/artigos/empty" },
  ];
  const urls = publishedArchiveShortPaths(posts, p => p.path, now);
  assert.deepEqual(urls, [publicPt, publicTh]);
  const ix = publicArticleShortIndex([publisherOnly, publicPt, ...urls], origin);
  assert.equal(ix.cddac01bbe5005, publicPt);
  assert.equal(ix[articleShortCode(publisherOnly)], publisherOnly);
  const thai = canonicalArticlePath(publicTh, origin)!;
  assert.equal(ix[articleShortCode(thai)], thai);
  assert.equal(Object.keys(ix).length, 3);
});
test("rejects off-site and non-article paths, never indexes an article hub", () => {
  assert.deepEqual(publicArticleShortIndex(["/artigos","/en/artigos","https://other.example/artigos/a","/admin/artigos/private","/artigos/%2fprivate"], origin), {});
});
