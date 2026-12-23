import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalFeedVideoCard, PortalAutoplayChoice } from "../src/publisher/portal/FeaturedVideos";
import type { PortalVideo } from "../src/publisher/portal/playback";

// Node/tsx test runner uses classic JSX; Next handles this automatically in the application.
Object.assign(globalThis, { React });

const controls = { automatic: true, mediaConsent: false, policy: {autoplay:true,externalPlayers:true}, active: null, setAutomatic: () => {}, setMediaConsent: () => {}, setActive: () => {} };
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

test("all 24 languages render checked playback preference separately from unchecked external consent", () => {
  for (const language of SUPPORTED_LOCALES) {
    const markup = renderToStaticMarkup(React.createElement(PortalAutoplayChoice, { language, controls }));
    const inputs=markup.match(/<input\b[^>]*>/g) ?? [];
    assert.equal(inputs.length,2,language);
    assert.match(markup,/<details/);
    assert.match(inputs[0], /checked=""/,language);
    assert.doesNotMatch(inputs[1], /checked=""/,language);
    assert.doesNotMatch(markup,/<iframe|<video\s/);
  }
});

test("editorial disabling overrides the visitor preference without loading media", () => {
  const policy={autoplay:false,externalPlayers:false};
  const markup=renderToStaticMarkup(React.createElement(PortalAutoplayChoice,{language:"pt",controls:{...controls,mediaConsent:true,policy}}));
  for(const input of markup.match(/<input\b[^>]*>/g) ?? []) {
    assert.match(input,/disabled=""/);assert.doesNotMatch(input,/checked=""/);
  }
});
