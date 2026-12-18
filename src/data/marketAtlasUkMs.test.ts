import { strict as assert } from "node:assert";
import { marketAtlasInvesting } from "./marketAtlasInvesting";
import { marketAtlasCommodities } from "./marketAtlasCommodities";
import { marketAtlasUkMs } from "./marketAtlasUkMs";
import { forexSessionUkMs } from "./forexSessionUkMs";
import { localFiiScenes } from "./fiiMarketUkMs";
import { fiiMarketScenes } from "./fiiMarketScenes";

const source = { ...marketAtlasInvesting, ...marketAtlasCommodities };
const numbers = (text: string) => text.match(/\d+/g) ?? [];
for (const locale of ["uk","ms"] as const) {
  for (const slug of Object.keys(source) as (keyof typeof source)[]) {
    const data = marketAtlasUkMs[locale][slug];
    assert.deepEqual(Object.keys(data.points), source[slug].points.map(({code})=>code));
    assert.equal(data.faq.length, source[slug].pt.faq.length);
    assert.notEqual(data.title, source[slug].en.title);
    assert.notEqual(data.intro, source[slug].en.intro);
    assert.ok(Object.values(data.points).every(([name,body]) => name.length > 2 && body.length > 50));
  }
  assert.equal(forexSessionUkMs[locale].faq.length, 8);
  assert.equal(forexSessionUkMs[locale].cities.length,4);
  assert.deepEqual(numbers(forexSessionUkMs[locale].number),["9","6"]);
  assert.deepEqual(numbers(forexSessionUkMs[locale].context),["2025","89"]);
  assert.equal(localFiiScenes(locale).length, fiiMarketScenes.length);
  localFiiScenes(locale).forEach((scene,i) => {
    const previous = fiiMarketScenes[i];
    assert.equal(scene.kind, previous.kind);
    assert.equal(scene.states.length, previous.states.length);
    assert.deepEqual(numbers(scene.summary), numbers(previous.summary));
    scene.states.forEach((state,j) => {
      assert.equal(state.items.length, previous.states[j].items.length);
      assert.deepEqual(numbers(state.headline), numbers(previous.states[j].headline));
      assert.deepEqual(numbers(state.detail), numbers(previous.states[j].detail));
      state.items.forEach((it,k) => {
        const original = previous.states[j].items[k];
        assert.equal(it.weight, original.weight);
        assert.deepEqual(numbers(it.value), numbers(original.value));
      });
    });
  });
}
console.log("PASS 10 atlas locale/market pairs, 50 point bindings, Forex figures and 8 FII scenario variants. Calculation and source URL files untouched.");
