import assert from "node:assert/strict";
import test from "node:test";
import { publishedTranslationAlternates, type PublishedTranslation } from "./articleAlternates";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
const now = Date.parse("2026-12-26T12:00:00Z");
const row = (language:string,slug:string,status="published",published_at="2026-12-26T08:00:00Z"):PublishedTranslation => ({language,slug,status,published_at});
test("24 real siblings receive reciprocal canonical language references including fil and pt-BR",()=>{
 const rows=SUPPORTED_LOCALES.map(l=>row(l,"test-"+l));
 for (const self of rows) {
  const a=publishedTranslationAlternates(rows,self,now);
  assert.equal(Object.keys(a!).length,25);
  assert.equal(a!["fil"],"/fil/artigos/test-tl");
  assert.equal(a!["pt-BR"],"/artigos/test-pt");
  assert.equal(a!["x-default"],a!["pt-BR"]);
 }
});
test("drafts, future, unknown, malicious and ambiguous siblings are excluded",()=>{
 const rows=[row("pt","original"),row("en","original-en"),row("es","draft","draft"),row("ja","future","published","2027-01-01"),row("xx","unknown"),row("ar","bad/slash"),row("fr","a"),row("fr","b")];
 const a=publishedTranslationAlternates(rows,rows[0],now);
 assert.deepEqual(a,{"pt-BR":"/artigos/original",en:"/en/artigos/original-en","x-default":"/artigos/original"});
 assert.equal(publishedTranslationAlternates(rows,{language:"fr",slug:"a"},now),undefined);
 assert.equal(publishedTranslationAlternates(rows,{language:"pt",slug:"wrong"},now),undefined);
});
test("single published row and invalid publication dates do not invent alternatives",()=>{
 assert.equal(publishedTranslationAlternates([row("pt","a"),row("en","b","published","invalid")],{language:"pt",slug:"a"},now),undefined);
});
