import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalFeedVideoCard } from "../src/publisher/portal/FeaturedVideos";
import type { PortalVideo } from "../src/publisher/portal/playback";

// Node/tsx test runner uses classic JSX; Next handles this automatically in the application.
Object.assign(globalThis, { React });

const controls = { automatic: false, active: null, setAutomatic: () => {}, setActive: () => {} };
const base = { id: "example", language: "pt", platform: "youtube", source_url: "https://youtu.be/abcdefghijk",
  embed_url: null, thumbnail_url: null, title: "Vídeo aprovado", description: "Exemplo", category: null,
  duration_label: "4:12", published_on: null };

test("long and short cards render inline, without a highlight region or third-party player before consent", () => {
  for(const format of ["horizontal","vertical"] as const){
    const video:PortalVideo={...base,format};
    const markup=renderToStaticMarkup(React.createElement(PortalFeedVideoCard,{video,language:"pt",pinned:true,controls}));
    assert.match(markup,/data-portal-video-in-feed/);
    assert.match(markup,new RegExp(`data-portal-video-format="${format}"`));
    assert.match(markup,/data-portal-video-pinned="true"/);
    assert.match(markup,format==="horizontal"?/Vídeo longo/:/Vídeo curto/);
    assert.match(markup,format==="horizontal"?/aspect-video/:/aspect-\[9\/16\]/);
    assert.match(markup,/<button/);
    assert.doesNotMatch(markup,/<iframe|<video\s|Conteúdos em destaque|<section/);
  }
});
