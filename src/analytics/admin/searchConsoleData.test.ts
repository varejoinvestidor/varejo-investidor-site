import test from "node:test";
import assert from "node:assert/strict";
import { searchConsoleRange,searchConsoleQuery,parseSearchConsoleMetrics,ARTICLE_PAGE_REGEX } from "./searchConsoleData";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { publisherHubPathForLocale } from "../../i18n/publisherHubPaths";
test("closed Pacific dates are not same-day data, 7 final days",()=>{
 const now=new Date("2026-12-26T22:00:00Z");assert.deepEqual(searchConsoleRange("7d",now),{start:"2026-12-17",end:"2026-12-23"});assert.equal(searchConsoleRange("today",now),null);
});
test("article filter includes all 24 actual locales, not admin or hub or third-party URLs",()=>{
 const regex=new RegExp(ARTICLE_PAGE_REGEX);for(const locale of SUPPORTED_LOCALES)assert.ok(regex.test("https://www.varejoinvestidor.com"+publisherHubPathForLocale(locale)+"/test"),locale);
 for(const url of ["https://www.varejoinvestidor.com/admin/artigos/a","https://www.varejoinvestidor.com/artigos","https://example.com/artigos/a","https://www.varejoinvestidor.com/pt/artigos/a?private=1"])assert.equal(regex.test(url),false,url);
 const q=searchConsoleQuery("2026-12-17","2026-12-23",true);assert.equal(q.dataState,"final");assert.equal(q.type,"web");assert.equal(q.dimensionFilterGroups?.[0].filters[0].dimension,"page");assert.ok(!("dimensions" in q));
});
test("missing, malformed or impossible Google aggregate is N/D rather than zero",()=>{
 assert.equal(parseSearchConsoleMetrics({}),null);assert.equal(parseSearchConsoleMetrics({rows:[]}),null);assert.equal(parseSearchConsoleMetrics({rows:[{clicks:10,impressions:1,ctr:1,position:1}]}),null);
 assert.deepEqual(parseSearchConsoleMetrics({rows:[{clicks:2,impressions:20,ctr:.1,position:4.5,keys:["ignored"]}]}),{clicks:2,impressions:20,ctr:.1,position:4.5});
});
