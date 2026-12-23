import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalFeedVideoCard } from "../src/publisher/portal/FeaturedVideos";
import { VideoPrivacyPreferences } from "../src/analytics/VideoPrivacyPreferences";
import { parseVideoPreferences, isVideoPreferenceStorageKey } from "../src/publisher/portal/videoPreferences";
import type { PortalVideo } from "../src/publisher/portal/playback";

// Node/tsx test runner uses classic JSX; Next handles this automatically in the application.
Object.assign(globalThis, { React });

const controls = { automatic: true, mediaConsent: false, policy: {autoplay:true,externalPlayers:true}, active: null, setActive: () => {} };
const base = { id: "example", language: "pt", platform: "youtube", source_url: "https://youtu.be/abcdefghijk",
  embed_url: null, thumbnail_url: null, title: "Vídeo aprovado", description: "Exemplo", category: null,
  duration_label: "4:12", published_on: null };

test("long and short cards render inline, without a highlight region or third-party player before consent", () => {
  for(const format of ["horizontal","vertical"] as const){
    const video:PortalVideo={...base,format};
    const markup=renderToStaticMarkup(React.createElement(PortalFeedVideoCard,{video,language:"pt",pinned:true,controls}));
    assert.match(markup,/data-portal-video-in-feed/);
    assert.doesNotMatch(markup,/portal-playback-options/);
    assert.match(markup,new RegExp(`data-portal-video-format="${format}"`));
    assert.match(markup,/data-portal-video-pinned="true"/);
    assert.match(markup,format==="horizontal"?/Vídeo longo/:/Vídeo curto/);
    assert.match(markup,format==="horizontal"?/aspect-video/:/aspect-\[9\/16\]/);
    assert.match(markup,/<button/);
    assert.doesNotMatch(markup,/<iframe|<video\s|Conteúdos em destaque|<section/);
  }
});

import { PublisherCatalogNotice } from "../src/components/publisher/PublisherCatalogNotice";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";

test("verified snapshot retains honest pending status and exact timestamp in all locales", () => {
  for (const language of SUPPORTED_LOCALES) {
    const markup = renderToStaticMarkup(React.createElement(PublisherCatalogNotice, { notice: {kind:"snapshot", capturedAt:"2026-12-23T04:31:00Z"}, language }));
    assert.match(markup, /data-publisher-catalog-status="snapshot"/);
    assert.match(markup, /2026-12-23 04:31 UTC/);
    assert.match(markup, /dir="ltr"/);
    assert.doesNotMatch(markup, /border-current/);
  }
  const unavailable = renderToStaticMarkup(React.createElement(PublisherCatalogNotice,{notice:{kind:"unavailable"},language:"pt"}));
  assert.match(unavailable,/Não foi possível carregar/);
  assert.match(unavailable,/border-current/);
});

test("all 24 languages provide separate media consent only in collapsed site privacy preferences",()=>{
  for(const language of SUPPORTED_LOCALES) {
    const markup=renderToStaticMarkup(React.createElement(VideoPrivacyPreferences,{language}));
    assert.match(markup,/id="video-privacy-preferences"/);
    assert.match(markup,/<details/);
    assert.equal((markup.match(/<button\b/g) ?? []).length,2);
    assert.doesNotMatch(markup,/<input|<iframe|<video\s/);
  }
});
test("prior media denial, autoplay opt-out and analytics keys never grant external media consent",()=>{
  assert.deepEqual(parseVideoPreferences(null,null),{automatic:true,mediaConsent:false});
  assert.deepEqual(parseVideoPreferences("off","on"),{automatic:false,mediaConsent:true});
  assert.deepEqual(parseVideoPreferences("on","off"),{automatic:true,mediaConsent:false});
  assert.deepEqual(parseVideoPreferences("on","allow"),{automatic:true,mediaConsent:false});
  assert.equal(isVideoPreferenceStorageKey("vi-analytics-choice"),false);
});
