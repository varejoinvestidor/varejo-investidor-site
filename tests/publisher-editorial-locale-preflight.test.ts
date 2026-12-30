import test from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";
import { localizePublisherCategory, publisherCategoryIdentity } from "../src/data/insights/categories";
import { articleReaderCopy } from "../src/publisher/public/articleReaderCopy";
import { hasExplicitArticleBanner } from "../src/publisher/blocks/editorialBlocks";
import { fxproLinks, fxproButtonLabels } from "../src/data/fxproLinks";
const names=["Bancos Centrais","Commodities","Criptomoedas","Economia Global","Educação Financeira","Estratégias de Investimento","Geopolítica","Mercados Financeiros"];
test("24 locales localize eight Publisher categories with stable filter identity",()=>{
 for(const locale of SUPPORTED_LOCALES){
  const labels=names.map(n=>localizePublisherCategory(locale,n));
  assert.equal(new Set(labels).size,names.length,locale);
  for(let i=0;i<names.length;i++) assert.equal(publisherCategoryIdentity(labels[i]),publisherCategoryIdentity(names[i]),locale);
 }
 assert.equal(localizePublisherCategory("ko","Educação Financeira"),"금융 교육");
 assert.equal(localizePublisherCategory("pl","Educação Financeira"),"Edukacja finansowa");
 assert.equal(localizePublisherCategory("vi","Educação Financeira"),"Giáo dục tài chính");
 assert.equal(localizePublisherCategory("th","Educação Financeira"),"ความรู้ทางการเงิน");
 assert.equal(localizePublisherCategory("tl","Educação Financeira"),"Edukasyong pinansyal");
 assert.equal(localizePublisherCategory("ko","Custom"),"Custom");
});
test("reader labels exist for all locales, including Tagalog alias",()=>{
 for(const locale of SUPPORTED_LOCALES){
  const copy=articleReaderCopy(locale);
  assert.ok(copy.articles && copy.sources && copy.share && copy.breadcrumb && copy.readingMinute && copy.video.watch,locale);
  if(locale!=="pt")assert.notEqual(copy.articles,articleReaderCopy("pt").articles,locale);
 }
 assert.deepEqual(articleReaderCopy("fil"),articleReaderCopy("tl"));
});
test("explicit educational banner prevents unrelated automatic promotion",()=>{
 const banner={type:"publisherInlineBanner",attrs:{data:{image:"/banners/artes/educacao-harpia-v2.webp",alt:"Education",href:"https://www.varejoinvestidor.com/en/educacao"}}};
 assert.equal(hasExplicitArticleBanner({type:"doc",content:[banner]},[]),true);
 assert.equal(hasExplicitArticleBanner({type:"doc",content:[]},[]),false);
 assert.equal(hasExplicitArticleBanner({type:"doc",content:[{...banner,attrs:{}}]},[]),false);
 assert.equal(hasExplicitArticleBanner({type:"doc",content:[]},[{preset:"fxpro",href:"https://direct.fxpro.group/en/partner/77014650?platform=web"}]),false);
});
test("24 locales retain the same established partner identifier and local button",()=>{
 for(const locale of SUPPORTED_LOCALES){
  const url=new URL(fxproLinks[locale]);
  assert.equal(url.host,"direct.fxpro.group");
  assert.match(url.pathname,/\/partner\/77014650$/);
  assert.equal(url.searchParams.get("platform"),"web");
  assert.ok(fxproButtonLabels[locale]);
 }
});
