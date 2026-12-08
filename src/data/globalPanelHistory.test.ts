import assert from "node:assert/strict";
import { test } from "node:test";
import { globalPanelIndicators } from "./globalCountryPanelTypes";
import { normalizeWorldBankHistory } from "./loadGlobalPanelHistory";
import { GET } from "../../app/api/public/painel-global/historico/route";

const keys = [
  "gdp", "gdpLocal", "gdpGrowth", "population", "inflation", "unemployment",
  "taxShare", "interestLocal", "centralDebt",
] as const;
const row = (metric: (typeof keys)[number], date: string, value: unknown, obs_status = "", countryiso3code = "BRA") =>
  ({ indicator: { id: globalPanelIndicators[metric] }, countryiso3code, date, value, obs_status });
const envelope = (rows: unknown[]) => [{ total: rows.length, page: 1, pages: 1 }, rows];
const empty = keys.map((key) => row(key, "2024", null));

test("orders sparse data, keeps true zero and negative observations, excludes forecasts", () => {
  const json = envelope([
    ...empty, row("gdpGrowth", "2022", 0), row("gdpGrowth", "2020", -2.3),
    row("gdpGrowth", "2025", 7, "F"), row("population", "2023", 100),
  ]);
  assert.deepEqual(normalizeWorldBankHistory(json, "BRA", 2025), {
    gdpGrowth: [{ year: 2020, value: -2.3 }, { year: 2022, value: 0 }],
    population: [{ year: 2023, value: 100 }],
  });
});

test("rejects an empty, partial, corrupt or mixed-country response", () => {
  assert.throws(() => normalizeWorldBankHistory(envelope(empty), "BRA", 2025));
  assert.throws(() => normalizeWorldBankHistory(envelope([row("population", "2023", 100)]), "BRA", 2025));
  assert.throws(() => normalizeWorldBankHistory(envelope([...empty, row("population", "2024", 100)]), "BRA", 2025));
  assert.throws(() => normalizeWorldBankHistory(envelope([...empty, row("population", "2023", "100")]), "BRA", 2025));
  assert.throws(() => normalizeWorldBankHistory(envelope([...empty, row("population", "2023", 100, "", "ARG")]), "BRA", 2025));
  assert.throws(() => normalizeWorldBankHistory(envelope([...empty, row("population", "1999", 100)]), "BRA", 2025));
  assert.throws(() => normalizeWorldBankHistory([{ page: 1, pages: 2, total: 100 }, empty], "BRA", 2025));
});

test("endpoint rejects ambiguous or malformed countries without an upstream call", async () => {
  for (const query of ["", "?pais=BR", "?pais=BRA&country=BRA", "?pais=BRA&pais=USA", "?country=brA", "?pais=BRA&page=1"]) {
    const response = await GET(new Request(`http://localhost/api/public/painel-global/historico${query}`));
    assert.equal(response.status, 400);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { error: "invalid_country" });
  }
});
