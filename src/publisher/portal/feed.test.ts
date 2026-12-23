import assert from "node:assert/strict";
import { test } from "node:test";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import type { PortalVideo } from "./playback";
import { buildPortalFeed, readFeedPlaybackPolicy, parseFeedPlaybackPolicy, readFeedPositions, parseFeedPositions, PORTAL_FEED_PAGE_SIZE, type PortalFeedEntry } from "./feed";
import { portalFeedCopy } from "./feedCopy";

const articles = Array.from({ length: 24 }, (_, i) => ({ id: `a${i+1}`, featured: i===0 }));
const video = (id: string, format: PortalVideo["format"], language = "pt"): PortalVideo => ({
  id, format, language, platform: "youtube", source_url: "https://youtu.be/" + id.padStart(11, "0"),
  embed_url: null, thumbnail_url: null, title: id, description: "", category: null, duration_label: null, published_on: null
});
const long = video("long", "horizontal"), short = video("short", "vertical");
const gallery = [video("h1","horizontal"),video("h2","horizontal"),video("v1","vertical"),video("v2","vertical")];
const ids = (feed: PortalFeedEntry<{id:string}>[]) => feed.map(entry => entry.kind === "video" ? entry.video.id : entry.article.id);

test("all articles, including former editorial highlight, retain chronology and pins appear on the first page", () => {
  const feed = buildPortalFeed({articles, visible: PORTAL_FEED_PAGE_SIZE, pins: [long, short], gallery, language:"pt"});
  assert.deepEqual(ids(feed), ["a1","a2","long","a3","a4","short","a5","a6","a7","h1","a8","a9"]);
  assert.deepEqual(feed.filter(e=>e.kind==="article").map(e=>e.article.id), articles.slice(0,9).map(a=>a.id));
  assert.ok(feed.filter(e=>e.kind==="video").slice(0,2).every(e=>e.pinned));
});

test("loading more extends the same feed without moving/repeating existing cards", () => {
  const args={articles,pins:[long,short],gallery,language:"pt"};
  const first=buildPortalFeed({...args,visible:9}), second=buildPortalFeed({...args,visible:18}), full=buildPortalFeed({...args,visible:24});
  assert.deepEqual(ids(second).slice(0,first.length),ids(first));
  assert.deepEqual(ids(full).slice(0,second.length),ids(second));
  assert.equal(new Set(ids(full)).size,ids(full).length);
  assert.deepEqual(full.filter(e=>e.kind==="video").map(e=>e.video.id),["long","short","h1","v1","h2","v2"]);
  assert.equal(full.filter(e=>e.kind==="article").length,articles.length);
});

test("position is per format, respects language, suppresses duplicates, and remains stable on small catalogs", () => {
  const clone={...long,id:"alias"};
  const out=buildPortalFeed({articles:articles.slice(0,3),visible:3,pins:[long,short,video("wrong","horizontal","en")],gallery:[clone,video("fresh","vertical")],language:"pt",positions:{horizontal:3,vertical:1}});
  assert.deepEqual(ids(out),["a1","short","a2","a3","long","fresh"]);
  assert.ok(!ids(out).includes("wrong")&&!ids(out).includes("alias"));
});

test("empty or filtered catalog has no synthetic articles; explicitly supplied approved videos still work for empty current feed", () => {
  assert.deepEqual(buildPortalFeed({articles:[],visible:9,language:"pt"}),[]);
  assert.deepEqual(ids(buildPortalFeed({articles:[],visible:9,pins:[long,short],language:"pt"})),["long","short"]);
  assert.deepEqual(ids(buildPortalFeed({articles:articles.slice(0,2),visible:9,language:"pt"})),["a1","a2"]);
});

test("existing JSON settings default safely and position controls refuse invalid values", () => {
  assert.deepEqual(readFeedPositions([{key:"featured",enabled:true},{key:"videos"}]),{horizontal:2,vertical:4});
  assert.deepEqual(readFeedPositions([{key:"videos",feed_positions:{horizontal:1,vertical:8}}]),{horizontal:1,vertical:8});
  assert.deepEqual(readFeedPositions([{key:"videos",feed_positions:{horizontal:"3",vertical:99}}]),{horizontal:2,vertical:4});
  const form=new FormData();form.set("pin_horizontal_after","1");form.set("pin_vertical_after","8");
  assert.deepEqual(parseFeedPositions(form),{horizontal:1,vertical:8});
  form.set("pin_horizontal_after","9");assert.throws(()=>parseFeedPositions(form));
});

test("new feed headings and format labels are localized in all 24 site languages", () => {
  const english=portalFeedCopy("en");
  for(const locale of SUPPORTED_LOCALES){
    const labels=portalFeedCopy(locale);
    assert.ok(Object.values(labels).every(Boolean),locale);
    if(locale!=="en")assert.notDeepEqual(labels,english,locale);
  }
});

test("editorial playback policy defaults on per locale, preserves explicit false and rejects truthy strings",()=>{
 assert.deepEqual(readFeedPlaybackPolicy([]),{autoplay:true,externalPlayers:true});
 assert.deepEqual(readFeedPlaybackPolicy([{key:"videos",playback_policy:{autoplay:false,externalPlayers:false}}]),{autoplay:false,externalPlayers:false});
 assert.deepEqual(readFeedPlaybackPolicy([{key:"videos",playback_policy:{autoplay:"false"}}]),{autoplay:true,externalPlayers:true});
 const form=new FormData();form.set("allow_autoplay","on");
 assert.deepEqual(parseFeedPlaybackPolicy(form),{autoplay:true,externalPlayers:false});
});
