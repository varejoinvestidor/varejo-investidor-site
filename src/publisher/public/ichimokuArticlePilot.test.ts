import assert from "node:assert/strict";
import test from "node:test";
import { candleFixture } from "./ichimokuCandleFixture";
import { candlesByScenario, countCandles, ichimokuExampleValid, periods } from "./ichimokuCandleModel";
import { decorativeIchimokuImages, ichimokuArticlePilot, ichimokuBefore, ichimokuPilotSlug } from "./ichimokuArticlePilot";

test("shown OHLC and 9/26/52 (+26) agree with the approved two scenarios", () => {
  assert.equal(ichimokuExampleValid, true);
  assert.deepEqual(periods, {tenkan: 9, kijun: 26, spanB: 52, displacement: 26});
  const {aligned, inside} = candlesByScenario;
  assert.deepEqual([aligned[0].open, aligned[23].close, inside[0].open, inside[23].close], [115.26,120.53,114.19,114.24]);
  assert.ok(Math.abs(aligned[23].spanB - 111.75) <= .01);
  assert.ok(Math.abs(inside[23].spanA - 113.60) <= .01);
  assert.equal(aligned.length, 24);
  assert.equal(inside.length, 24);
  assert.ok(inside.filter((r,i) => i && (r.tenkan > r.kijun) !== (inside[i-1].tenkan > inside[i-1].kijun)).length >= 2);
  assert.deepEqual(countCandles(candleFixture.aligned.slice(1)), []);
});

test("only exact decorative body photos are omitted; source, cover, metadata and linked content survive", () => {
  const [cover, ...decorative] = [...decorativeIchimokuImages];
  const h = (text: string) => ({type:"heading",content:[{type:"text",text}]});
  const image = (attrs: object) => ({type:"image",attrs});
  const keep = [
    image({src:cover}), image({src:"https://site.example/different.webp"}),
    image({src:decorative[0],alt:"Descrição importante"}),
    image({src:decorative[1],title:"Legenda importante"}),
    image({src:decorative[2],caption:"Legenda alternativa"}),
    image({src:decorative[3],href:"https://site.example/fonte"}),
    {...image({src:decorative[3]}),marks:[{type:"link"}]},
    {type:"publisherInlineBanner",attrs:{data:{image:decorative[3]}}},
  ];
  const intro = ["3. A nuvem representa um território de mercado","4. A relação entre movimento recente e equilíbrio estrutural","5. O tempo também participa da análise","6. Um exemplo prático de interpretação integrada"].map(h);
  const nodes = [...intro, ...decorative.map(src=>image({src,alt:" "})), ...keep, {type:"table"}, h(ichimokuBefore)];
  const article = {type:"doc", content:nodes};
  const pilot = ichimokuArticlePilot("pt",ichimokuPilotSlug,article,cover);
  assert.deepEqual(pilot?.content.content, [...intro,...keep,...nodes.slice(-2)]);
  assert.deepEqual(pilot?.examples.map(e => [e.kind,e.anchor.text]), [["nuvem",intro[1].content[0].text],["linhas",intro[2].content[0].text],["candles",ichimokuBefore]]);
  assert.equal(article.content.length,20);
  assert.equal(ichimokuArticlePilot("en",ichimokuPilotSlug,article,cover),null);
  assert.equal(ichimokuArticlePilot("pt",ichimokuPilotSlug+"-outra",article,cover),null);
  assert.equal(ichimokuArticlePilot("pt",ichimokuPilotSlug,{type:"doc",content:nodes.slice(0,-1)},cover),null);
  assert.equal(ichimokuArticlePilot("pt",ichimokuPilotSlug,{type:"doc",content:[...nodes,intro[1]]},cover),null);
  assert.equal(ichimokuArticlePilot("pt",ichimokuPilotSlug,{type:"doc",content:[intro[1],intro[0],...nodes.slice(2)]},cover),null);
});
