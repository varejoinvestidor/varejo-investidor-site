import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import postcss from "postcss";

const globalCss=postcss.parse(readFileSync("app/globals.css","utf8"));
const hubCss=postcss.parse(readFileSync("src/components/publisher/publisherPublicTheme.css","utf8"));

test("landing-page section padding never applies to the compact publisher hub",()=>{
  const landingPadding: string[]=[];
  globalCss.walkRules(rule=>{
    if (!rule.selector.includes("section:not(.premium-stage):not(.home-hero)")) return;
    if (rule.nodes.some(node=>node.type==="decl" && node.prop==="padding-top")) landingPadding.push(rule.selector);
  });
  assert.equal(landingPadding.length,2);
  for(const selector of landingPadding) assert.match(selector,/main:not\(\.vi-public-articles--hub\)\s*>/);
});

test("desktop and mobile compact hub selectors are explicit and out-rank broad first-section styles",()=>{
  const hero="main.vi-public-articles.vi-public-articles--hub > section.editorial-hub-intro--compact";
  const content="main.vi-public-articles.vi-public-articles--hub > section:is(.editorial-hub-categories, .editorial-hub-search, .editorial-hub-feed)";
  const declarations=(selector:string,prop:string)=>{const values:string[]=[];hubCss.walkRules(rule=>{if(rule.selector!==selector)return;rule.walkDecls(prop,decl=>{assert.equal(decl.important,true);values.push(decl.value)});});return values;};
  assert.deepEqual(declarations(hero,"padding-top"),["7.5rem","1rem"]);
  assert.deepEqual(declarations(hero,"padding-bottom"),["1.25rem","1rem"]);
  assert.deepEqual(declarations(content,"padding-block"),["1rem"]);
  // 3 class selectors plus 2 type selectors; stronger than the old broad
  // main > section:not(.premium-stage):not(.home-hero) (2 classes, 2 types).
  assert.match(hero,/^main\.vi-public-articles\.vi-public-articles--hub > section\./);
  assert.match(content,/^main\.vi-public-articles\.vi-public-articles--hub > section:is\(\./);
});
