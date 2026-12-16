export function parsePortfolioAmount(raw: string, locale: string) {
  if (/\d[eE][+-]?\d/.test(raw) || /^\s*\(.*\)\s*$/.test(raw)) return 0;
  const cleaned = raw.replace(/[^\d,.-]/g, "").trim();
  if (!cleaned) return 0;
  if (cleaned.includes("-")) return 0;
  const intl = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : locale);
  const decimal = intl.formatToParts(1.5).find(p => p.type === "decimal")?.value ?? ".";
  const separate = (sep: string) => sep === "." ? "\\." : ",";
  let normalized = cleaned;
  if (cleaned.includes(".") && cleaned.includes(",")) {
    const sign = cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".") ? "," : ".";
    const groupMark = sign === "." ? "," : ".";
    const parts = cleaned.split(sign);
    const grouping = new RegExp(`^\\d{1,3}(?:${separate(groupMark)}\\d{3})+$`);
    if (parts.length !== 2 || !grouping.test(parts[0]) || !/^\d+$/.test(parts[1])) return 0;
    normalized = parts[0].replaceAll(groupMark, "") + "." + parts[1];
  } else if (cleaned.includes(".") || cleaned.includes(",")) {
    const sign = cleaned.includes(".") ? "." : ",";
    const group = new RegExp(`^\\d{1,3}(?:${separate(sign)}\\d{3})+$`);
    normalized = sign !== decimal && group.test(cleaned) ? cleaned.replaceAll(sign,"") : cleaned.replace(sign,".");
  }
  if (!/^\d+(?:\.\d*)?$|^\.\d+$/.test(normalized)) return 0;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function parsePortfolioRate(raw: string | undefined) {
  const value = raw?.trim().replace(",",".") ?? "";
  if (!/^\d+(?:\.\d*)?$|^\.\d+$/.test(value)) return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
}

export function normalizePortfolio<T extends {value:number;currency:string}>(items: readonly T[], base: string, rates: Readonly<Record<string,string | undefined>>) {
  const entered = items.filter(item=>Number.isFinite(item.value)&&item.value>0);
  const missing = new Set<string>();
  const converted = entered.flatMap(item => {
    const rate = item.currency === base ? 1 : parsePortfolioRate(rates[item.currency]);
    if (rate === undefined || !Number.isFinite(item.value*rate)) {missing.add(item.currency);return [];}
    return [{...item,value:item.value*rate}];
  });
  const total = converted.reduce((sum,item)=>sum+item.value,0);
  const valid = missing.size===0&&Number.isFinite(total);
  return { entered, converted:valid?converted:[], missing:[...missing].sort(), invalidTotal: !Number.isFinite(total), total:valid?total:0 };
}
