import assert from "node:assert/strict";
import { test } from "node:test";
import atlas from "world-atlas/countries-110m.json";
import { globeCodeByNumeric, globeCodeFromIso2 } from "./globeCountryCodes";

test("joins analytics country codes to the existing globe's geometry codes", () => {
  assert.equal(globeCodeFromIso2(" br "), globeCodeByNumeric.get("076"));
  assert.equal(globeCodeFromIso2("FR"), "FRA");
  assert.equal(globeCodeFromIso2("IN"), "IND");
  assert.equal(globeCodeFromIso2("GB"), "GBR");
  assert.equal(globeCodeFromIso2("ZA"), "ZAF");
});

test("leaves unknown and unavailable countries to the tabular report", () => {
  assert.equal(globeCodeFromIso2("—"), undefined);
  assert.equal(globeCodeFromIso2("ZZ"), undefined);
  assert.equal(globeCodeFromIso2("SG"), undefined);
  const geometries = new Set(atlas.objects.countries.geometries.map(({ id }) => id));
  assert.deepEqual([...globeCodeByNumeric.keys()].filter((id) => !geometries.has(id)), []);
});
