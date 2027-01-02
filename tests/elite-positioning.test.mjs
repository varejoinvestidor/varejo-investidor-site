import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { elitePositioningLocales,getElitePositioningCopy } from "../src/data/elitePositioningCopy.ts";
import { eliteSignalLabelLocales,getEliteSignalLabels } from "../src/data/eliteSignalLabels.ts";
import { getEliteReportScope } from "../src/data/eliteReportScopeCopy.ts";
const expected="pt en es fr de it ar fa hi ur bn tr ru id vi th tl zh ja ko pl he uk ms".split(" ").sort();
test("all 24 site locales have complete positioning and signal copy",()=>{
 assert.deepEqual([...elitePositioningLocales].sort(), expected);
 assert.deepEqual([...eliteSignalLabelLocales].sort(),expected);
 for(const locale of expected){
  const p=getElitePositioningCopy(locale);
  assert.equal(p.pillars.length,4,locale);
  for(const item of p.pillars) assert.ok(item.length===2&&item.every(Boolean),locale);
  for(const [key,value] of Object.entries(p)) assert.ok(value.length>0,locale+":"+key);
  assert.ok(Object.values(getEliteSignalLabels(locale)).every(Boolean));
  assert.ok(getEliteReportScope(locale).every(Boolean));
 }
 assert.equal(getEliteSignalLabels("pt").take,"Take Profit");
 assert.equal(getEliteSignalLabels("ja").stop,"損切り");
 assert.equal(getEliteSignalLabels("ar").sell,"بيع");
});
test("example is illustrative, not a fabricated trade receipt",()=>{
 const s=readFileSync(new URL("../src/components/signals/WhatsAppPhoneSignal3D.tsx",import.meta.url),"utf8");
 assert.ok(!s.includes("25670079")&&!s.includes("+3.20")&&!s.includes("-4.70"));
 assert.match(s,/labels\.notice/);
});
test("plans lead Select and no cross-language fallback on Elite landing",()=>{
 const s=readFileSync(new URL("../app/signals/page.tsx",import.meta.url),"utf8");
 assert.ok(s.indexOf('id="elite-packages"')<s.indexOf("positioning?.selectIntro"));
 assert.ok(!s.includes("getLoboChannelUrlWithFallback"));
 assert.match(s,/!native && <a href="#elite-packages"/);
});
