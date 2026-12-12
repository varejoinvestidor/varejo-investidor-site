import { test } from "node:test";
import assert from "node:assert/strict";
import { CHART_NODE, INLINE_BANNER_NODE, chartScale, EXAMPLE_LIQUIDITY_CHART, parseBlockAttribute, parseChartValue, validateChart, validateInlineBanner } from "../src/publisher/blocks/editorialBlocks";
import { sanitizeTipTapForSave } from "../src/publisher/editor/youtubeEmbed";

test("chart preserves the requested positive, negative and zero-baseline scale", () => {
  const data = validateChart(EXAMPLE_LIQUIDITY_CHART)!;
  assert.deepEqual(data.points.map(p => p.value), [300, 120, -20, -320]);
  assert.deepEqual(data.points.map(p => p.label), ["Hoje","Dia 30","Dia 60","Dia 90"]);
  const scale = chartScale(data.points);
  assert.ok(scale.lower <= -320 && scale.upper >= 300);
  assert.ok(scale.ticks.includes(0));
  assert.equal(chartScale([{label:"zero",value:0}]).lower, 0);
  assert.equal(chartScale([{label:"negative",value:-5}]).upper, 0);
  assert.equal(chartScale([{label:"positive",value:5}]).lower, 0);
});

test("validates custom labels, numeric bounds and rejects HTML payload attributes", () => {
  assert.equal(parseChartValue("−12,5"), -12.5);
  assert.equal(parseChartValue("1.000,2"), null);
  assert.equal(parseChartValue("=1+1"), null);
  assert.equal(validateChart({...EXAMPLE_LIQUIDITY_CHART, points:[{label:"a",value:NaN},{label:"b",value:1}]}),null);
  assert.equal(validateChart({...EXAMPLE_LIQUIDITY_CHART, points:[{label:"a",value:1e14},{label:"b",value:1}]}),null);
  assert.equal(validateChart({...EXAMPLE_LIQUIDITY_CHART, points:Array(9).fill({label:"a",value:1})}),null);
  assert.equal(parseBlockAttribute("x".repeat(6001)), null);
  assert.equal(parseBlockAttribute("<script>"), null);
});

test("banner rejects pseudo-protocols, third-party credentials, escaping and missing alt", () => {
  const input = {image:"/public.png",alt:"Banner editorial",href:"/canais-whatsapp"};
  assert.deepEqual(validateInlineBanner(input),input);
  for(const invalid of ["javascript:alert(1)","data:text/html,abc","//otherhost.com/a","/\\otherhost.com","/%2fotherhost.com","https://user:pass@example.com/a"]) {
    assert.equal(validateInlineBanner({...input,image:invalid}), null, invalid);
    assert.equal(validateInlineBanner({...input,href:invalid}), null, invalid);
  }
  assert.equal(validateInlineBanner({...input,alt:" "}), null);
});

test("server sanitation keeps chart/banners at exact document positions and legacy banners/videos untouched", () => {
  const block = {type:CHART_NODE, attrs:{data:EXAMPLE_LIQUIDITY_CHART, iframe:"<iframe>"}};
  const bannerData = {image:"https://www.varejoinvestidor.com/banner.png",alt:"Editorial",href:"/artigos"};
  const inline = {type:INLINE_BANNER_NODE,attrs:{data:bannerData}};
  const p = (text:string) => ({type:"paragraph",content:[{type:"text",text}]});
  const input={type:"doc",content:[p("antes"),block,p("meio"),inline,p("depois")],publisher_banners:[{id:"legacy",placement:"top"}],publisher_videos:{primary:"youtube"}};
  const out=sanitizeTipTapForSave(input);
  assert.deepEqual(out.content,[p("antes"),{type:CHART_NODE,attrs:{data:EXAMPLE_LIQUIDITY_CHART}},p("meio"),inline,p("depois")]);
  assert.deepEqual(out.publisher_banners,input.publisher_banners);
  assert.deepEqual(out.publisher_videos,input.publisher_videos);
  assert.deepEqual(sanitizeTipTapForSave({type:"doc",content:[{type:INLINE_BANNER_NODE,attrs:{data:{...bannerData,href:"javascript:"}}}]}).content,[{type:"paragraph"}]);
  assert.ok("iframe" in block.attrs);
});
