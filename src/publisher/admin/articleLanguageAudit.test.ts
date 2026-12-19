import assert from "node:assert/strict";
import test from "node:test";
import { buildArticleLanguageAudit, type AuditRow } from "./articleLanguageAudit";

const at = Date.parse("2026-12-15T12:00:00Z");
const row=(id:string,group:string|null,language:string,status:string,title:string,published_at:string|null=null):AuditRow => ({
  id,translation_group_id:group,language,status,title,slug:id,published_at,updated_at:"2026-12-14T00:00:00Z",
});
const past="2026-12-14T01:00:00Z";
const future="2026-12-16T01:00:00Z";
const fixture = [
  row("a","one","pt","published","Renda: O motor do capital",past),
  row("b","one","en","published","Income: the engine of capital",past),
  row("c","one","vi","published"," renda: o  motor do capital ",past),
  row("d","one","vi","draft","Thu nhập: động lực của vốn"),
  row("e","one","fil","published","Kita at kapital",past),
  row("f","one","fr","published","Revenu et capital",future),
  row("g","two","pt","draft","Índia"),
  row("h","three","en","published","Independent English original",past),
  row("i",null,"en","draft","Untethered English draft"),
  row("j","one","xx","published","Unsupported",past),
  row("k","one","pt","draft","Alternate PT draft"),
];
test("count group coverage distinctly from rows, pending and truly absent",()=>{
  const a=buildArticleLanguageAudit(fixture,["pt","en","vi","fr","tl","ja"],at);
  assert.equal(a.rowCount,11);
  assert.equal(a.rowTotals.published,6);
  assert.equal(a.rowTotals["not-live"],1);
  assert.equal(a.sourceGroupCount,2);
  assert.equal(a.publishedPtSourceGroupCount,1);
  const v=a.byLanguage.find(x=>x.language==="vi")!;
  assert.equal(v.rows.draft,1); assert.equal(v.sourceGroups.published,1);
  assert.equal(v.groupsWithMultipleVariants,1);
  assert.equal(v.sourceGroups.missing,1); assert.equal(v.publishedPtSourceGroups.missing,0);
  assert.equal(a.byLanguage.find(x=>x.language==="tl")!.sourceGroups.published,1);
  assert.equal(a.byLanguage.find(x=>x.language==="fr")!.sourceGroups["not-live"],1);
  assert.equal(a.byLanguage.find(x=>x.language==="ja")!.sourceGroups.missing,2);
});
test("warnings only compare titles inside the PT group; unlinked and unsupported are visible separately",()=>{
  const a=buildArticleLanguageAudit(fixture,["pt","en","vi","fr","tl","ja"],at);
  assert.deepEqual(a.duplicateTitleWarnings.map(x=>x.id),["c"]);
  assert.deepEqual(a.unlinked.map(x=>x.reason),["no-pt-source","no-group-id"]);
  assert.deepEqual(a.unsupported.map(x=>x.id),["j"]);
  assert.equal(a.groups.find(x=>x.group==="one")?.source.id,"a");
});
