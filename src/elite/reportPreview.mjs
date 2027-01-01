// Public, language-independent projection. Never serialize raw operations or account data.
const STATES = new Set(["current", "snapshot", "archive", "unavailable"]);
const number = (s, reference = null) => {
  const normalized = s.trim().replace(/\u2212/g, "-").replace(/\s/g, "");
  const value = normalized.includes(",") ? normalized.replace(/\./g, "").replace(",", ".") : normalized;
  const n = Number(value);
  // Archived labels use Portuguese grouping, e.g. 13.113 pips, while the numeric field retains 13113.
  if (/^[+-]?\d{1,3}(?:\.\d{3})+$/.test(normalized) && (normalized.match(/\./g).length > 1 || reference === Number(normalized.replace(/\./g, "")))) return Number(normalized.replace(/\./g, ""));
  return /^[+-]?\d+(?:\.\d+)?$/.test(value) && Number.isFinite(n) ? n : null;
};
export function projectEliteResearch(data) {
  const state = data?.source?.state;
  if (!STATES.has(state)) throw Error("Invalid source status");
  const confirmedAt = ["current", "snapshot"].includes(state) ? data.source.confirmedAt : null;
  if (confirmedAt !== null && (typeof confirmedAt !== "string" || !Number.isFinite(Date.parse(confirmedAt)))) throw Error("Invalid confirmation");
  if (["current", "snapshot"].includes(state) && confirmedAt === null) throw Error("Missing confirmation");
  const periods = [], keys = new Set();
  // Closed public operations from the official hub; expose no individual records.
  const operationMonths = new Map();
  const names = ["janeiro","fevereiro","marco","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  for (const op of (Array.isArray(data.completedOperations) ? data.completedOperations : [])) {
    if (op.status !== "closed" || typeof op.reportMonth !== "string") continue;
    const match = op.reportMonth.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").match(/^([^/]+?)\s*\/\s*(\d{4})$/);
    if (!match) continue;
    const token = match[1].trim();
    const index = /^\d{1,2}$/.test(token) ? Number(token)-1 : names.indexOf(token);
    if (index < 0 || index > 11) continue;
    const key = match[2]+"-"+String(index+1).padStart(2,"0");
    const agg = operationMonths.get(key) ?? {count:0,pips:0,known:0};
    agg.count++;
    if (Number.isFinite(op.pips)) { agg.pips += op.pips; agg.known++; }
    operationMonths.set(key,agg);
  }
  if (!Array.isArray(data.monthly)) throw Error("Missing monthly reports");
  for (const row of data.monthly) {
    if (!Number.isInteger(row.year) || row.year < 1900 || row.year > 2200 || !Number.isInteger(row.monthIndex) || row.monthIndex < 0 || row.monthIndex > 11 || !Number.isSafeInteger(row.signals) || row.signals < 0) throw Error("Invalid monthly report");
    const key = row.year + "-" + String(row.monthIndex + 1).padStart(2, "0");
    if (keys.has(key)) throw Error("Duplicate period");
    keys.add(key);
    const label = typeof row.result === "string" ? row.result : "";
    // Only explicit reported units. Do not coerce annual or points values into pips.
    const pip = label.match(/^\s*([+\u2212-]?\s*\d[\d.,]*)\s*pips\b/i);
    const index = label.match(/([+\u2212-]?\s*\d[\d.,]*)\s+pontos\s+(?:em\s+\d+\s+operações\s+de\s+índice|de\s+índice)/i);
    periods.push({
      key, signals: row.signals, documentedOperations: operationMonths.get(key)?.count ?? 0,
      documentedPips: operationMonths.get(key)?.known ? Math.round(operationMonths.get(key).pips*10)/10 : null,
      reportedPips: pip ? number(pip[1], row.pips) : null,
      indexPoints: index ? number(index[1]) : null,
      ...(row.status==="Provisório (operações)"?{provisional:true}:{}),
      assets: Array.isArray(row.assets) ? [...new Set(row.assets.filter(a => typeof a === "string" && /^[\p{L}\p{N}./_ -]{1,47}$/u.test(a)))].sort() : [],
    });
  }
  periods.sort((a,b) => a.key.localeCompare(b.key));
  return { schemaVersion: 1, source: {state,confirmedAt}, periods: state === "unavailable" ? [] : periods };
}


