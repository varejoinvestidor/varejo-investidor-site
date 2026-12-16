import test from "node:test";
import assert from "node:assert/strict";
import { buildGeoDashboard } from "./geoDashboard";
import { globeIso2Codes } from "../../components/atlas/globeCountryCodes";

const row = (country_code: string, page_views: number, clicks = 0) => ({
  country_code, page_views, clicks, unique_sessions: 1, region_id: "other",
});

test("coverage counts mapped visualizations, excludes clicks-only and invalid codes", () => {
  const result = buildGeoDashboard([row("BO", 3), row(" MZ ", 2), row("ZA", 0, 8), row("MT", 2), row("XX", 6)], 100, true);
  assert.equal(result.mappedVisits, 2);
  assert.equal(result.observedVisits, 3);
  assert.equal(result.catalogSize, globeIso2Codes.length);
  assert.equal(result.places.find((item) => item.code === "BO")?.name, "Bolívia");
  assert.equal(result.places.find((item) => item.code === "MZ")?.name, "Moçambique");
  assert.equal(result.places.find((item) => item.code === "ZA")?.row?.clicks, 8);
  assert.equal(result.places.find((item) => item.code === "NG")?.row, undefined);
  assert.equal(result.complete, true);
});

test("reaching the row limit or a failed query never implies unobserved countries have no traffic", () => {
  const limited = buildGeoDashboard([row("BR", 1)], 1, true);
  assert.equal(limited.capReached, true);
  assert.equal(limited.complete, false);
  assert.equal(buildGeoDashboard([], 100, false).complete, false);
  assert.equal(buildGeoDashboard([], 100, true).complete, true);
});
