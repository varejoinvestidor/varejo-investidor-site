import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyGlobalPanel, mergeWorldBankIndicators, parseEcbReferenceRates, parseWorldBankPage, worldBankCountries } from "./loadGlobalCountryPanel";
import { globalPanelIndicators } from "./globalCountryPanelTypes";

const records = [
  { id: "BRA", iso2Code: "BR", name: "Brazil", region: { id: "LCN", value: "Latin America & Caribbean" }, capitalCity: "Brasilia" },
  { id: "PAN", iso2Code: "PA", name: "Panama", region: { id: "LCN", value: "Latin America & Caribbean" }, capitalCity: "" },
  { id: "WLD", iso2Code: "1W", name: "World", region: { id: "NA", value: "Aggregates" }, capitalCity: "" },
];
const gdp = globalPanelIndicators.gdp;
const pop = globalPanelIndicators.population;
const observation = (id: string, date: string, value: unknown, code = "BRA") => ({ indicator: { id }, countryiso3code: code, date, value });

test("World Bank countries exclude aggregates; currencies are not guessed", () => {
  const countries = worldBankCountries(records);
  assert.deepEqual([...countries.keys()], ["BRA", "PAN"]);
  assert.equal(countries.get("BRA")?.currency, "BRL");
  assert.equal(countries.get("PAN")?.currency, null);
  assert.equal(countries.get("PAN")?.capital, null);
  assert.throws(() => worldBankCountries([records[0], records[0]]), /Invalid World Bank country/);
});

test("latest finite reported observation wins without filling missing values or using the aggregate", () => {
  const countries = worldBankCountries(records);
  mergeWorldBankIndicators(countries, [
    observation(gdp, "2022", 17),
    observation(gdp, "2024", 19),
    observation(gdp, "2023", 18),
    observation(gdp, "2025", null),
    observation(gdp, "2026", Infinity),
    observation(gdp, "2027", 100),
    observation(gdp, "2026", "20"),
    observation(gdp, "2026", 99, "WLD"),
    observation(pop, "2025", 0),
    observation(pop, "2025", null, "PAN"),
  ], [gdp, pop], 2026);
  assert.deepEqual(countries.get("BRA")?.metrics, { gdp: { year: 2024, value: 19 }, population: { year: 2025, value: 0 } });
  assert.deepEqual(countries.get("PAN")?.metrics, {});
  assert.throws(() => mergeWorldBankIndicators(countries, [observation(gdp, "2025", 10)], [gdp, pop], 2026), /group incomplete/);
  assert.throws(() => mergeWorldBankIndicators(countries, [observation("WRONG", "2025", 10)], [gdp], 2026), /Unexpected/);
});

test("World Bank error responses and invalid pagination cannot be published", () => {
  assert.deepEqual(parseWorldBankPage([{ total: 1, pages: 1, page: "1" }, [records[0]]]).rows, [records[0]]);
  assert.throws(() => parseWorldBankPage([{ message: "API error" }]), /Invalid World Bank data/);
  assert.throws(() => parseWorldBankPage([{ total: 5, pages: 8, page: 6 }, []]), /Invalid World Bank pagination/);
});

test("ECB only publishes recent positive source observations plus the EUR base", () => {
  const xml = '<Cube time="2026-12-07"><Cube currency="USD" rate="1.125"/><Cube currency="JPY" rate="0"/><Cube currency="BRL" rate="6.25"/></Cube>';
  const result = parseEcbReferenceRates(xml, new Date("2026-12-08T13:00:00Z"));
  assert.equal(result?.date, "2026-12-07");
  assert.deepEqual(Object.fromEntries(result?.rates ?? []), { USD: 1.125, BRL: 6.25, EUR: 1 });
  assert.equal(parseEcbReferenceRates(xml, new Date("2026-12-15T13:00:00Z")), null);
});

test("snapshots become delayed after 24h and are unavailable after seven days", () => {
  const checkedAt = "2026-12-01T11:00:00Z";
  const data = { checkedAt, countries: [...worldBankCountries(records).values()] };
  const t = Date.parse(checkedAt);
  const day = 86_400_000;
  assert.equal(classifyGlobalPanel(data, t - 1).status, "unavailable");
  assert.equal(classifyGlobalPanel(data, t + day - 1).status, "current");
  assert.equal(classifyGlobalPanel(data, t + day).status, "delayed");
  assert.equal(classifyGlobalPanel(data, t + 7 * day - 1).checkedAt, checkedAt);
  assert.deepEqual(classifyGlobalPanel(data, t + 7 * day), { status: "unavailable", checkedAt: null, countries: [] });
});

test("partial mode accepts verified series and still rejects foreign indicator IDs", () => {
  const countries = worldBankCountries([{ id: "BRA", iso2Code: "BR", name: "Brazil", region: { id: "LCN", value: "Latin America" } }]);
  const gdp = "NY.GDP.MKTP.CD", local = "NY.GDP.MKTP.CN";
  const row = { indicator: { id: gdp }, countryiso3code: "BRA", date: "2024", value: 100 };
  assert.equal(mergeWorldBankIndicators(countries, [row], [gdp, local], 2026, false), 1);
  assert.deepEqual(countries.get("BRA")?.metrics, { gdp: {year: 2024, value: 100} });
  assert.throws(() => mergeWorldBankIndicators(countries, [{ ...row, indicator: {id: local} }, { ...row, indicator: {id: "bad"} }], [gdp, local], 2026, false), /Unexpected/);
  assert.equal(countries.get("BRA")?.metrics.gdpLocal, undefined);
});
