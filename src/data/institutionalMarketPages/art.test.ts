import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { getInstitutionalMarketPage } from "./index";

test("each numbered market chapter has one distinct editorial WebP", () => {
  const seen = new Set<string>();
  for (const slug of ["forex","acoes","cripto","etfs","ouro","petroleo","commodities"] as const) {
    for (const locale of ["pt","en"]) {
      const page=getInstitutionalMarketPage(slug,locale);
      assert.equal(page?.sections.length,10,`${slug} ${locale}`);
    }
    for (let i=1;i<=10;i++){
      const rel=`public/markets/card-art/${slug}/${String(i).padStart(2,"0")}.webp`;
      const b=readFileSync(join(process.cwd(),rel));
      assert.equal(b.subarray(0,4).toString(),"RIFF",rel);
      assert.equal(b.subarray(8,12).toString(),"WEBP",rel);
      assert.ok(b.length>5_000&&b.length<150_000,rel);
      const hash=createHash("sha256").update(b).digest("hex");
      assert.ok(!seen.has(hash),rel);
      seen.add(hash);
    }
  }
  assert.equal(seen.size,70);
});
