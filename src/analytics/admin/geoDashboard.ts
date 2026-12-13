import { globeCodeFromIso2, globeIso2Codes } from "../../components/atlas/globeCountryCodes";
import { countryDisplayName, countryToAnalyticsRegion } from "../regions";
import type { AnalyticsCountryRow } from "../types";

const names = new Intl.DisplayNames("pt-BR", { type: "region", fallback: "none" });
const alphabetical = new Intl.Collator("pt-BR");
const catalog = new Set(globeIso2Codes);
const unusable = new Set(["XX", "T1", "ZZ", "EU", "UN", "QO", "EZ"]);

export function buildGeoDashboard(rows: readonly AnalyticsCountryRow[], limit: number, available: boolean) {
  const byCode = new Map<string, AnalyticsCountryRow>();
  for (const row of rows) {
    const code = row.country_code.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && !unusable.has(code) && names.of(code)) byCode.set(code, row);
  }

  const capReached = rows.length >= limit;
  const complete = available && !capReached;
  const places = Array.from(new Set([...catalog, ...byCode.keys()])).map((code) => {
    const row = byCode.get(code);
    const knownName = countryDisplayName(code);
    return {
      code,
      name: knownName === code ? names.of(code) ?? code : knownName,
      globeCode: globeCodeFromIso2(code),
      region: row?.region_id ?? countryToAnalyticsRegion(code),
      row,
      visited: Boolean(row && row.page_views > 0),
    };
  }).sort((a, b) => alphabetical.compare(a.name, b.name));
  const mappedVisits = places.filter((place) => place.globeCode && place.visited).length;
  const observedVisits = places.filter((place) => place.visited).length;
  return { places, mappedVisits, observedVisits, capReached, complete, catalogSize: catalog.size };
}
