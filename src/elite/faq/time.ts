export const ELITE_REFERENCE_ZONE = "America/Sao_Paulo";
export const ELITE_REFERENCE_WINDOWS = [[8, 15], [21, 24]] as const;

function dayParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const pick = (key: string) => Number(parts.find((p) => p.type === key)?.value);
  return [pick("year"), pick("month"), pick("day")] as const;
}

function asZonedDate(now: Date, hour: number) {
  const [y,m,d] = dayParts(now, ELITE_REFERENCE_ZONE);
  const wanted = Date.UTC(y, m - 1, d, hour);
  const source = new Intl.DateTimeFormat("en-GB", { timeZone: ELITE_REFERENCE_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hourCycle: "h23", hour: "2-digit", minute: "2-digit" });
  let estimate = wanted;
  for (let pass = 0; pass < 3; pass++) {
    const parts = source.formatToParts(estimate);
    const take = (key: string) => Number(parts.find((p) => p.type === key)?.value);
    const observed = Date.UTC(take("year"), take("month") - 1, take("day"), take("hour"), take("minute"));
    estimate += wanted - observed;
  }
  return new Date(estimate);
}

export function eliteLocalWindows(now: Date, timeZone: string) {
  const localDay = dayParts(now, timeZone).join("-");
  const format = new Intl.DateTimeFormat("pt-BR", { timeZone, hourCycle: "h23", hour: "2-digit", minute: "2-digit" });
  const date = new Intl.DateTimeFormat("pt-BR", { timeZone, day: "2-digit", month: "2-digit" });
  return ELITE_REFERENCE_WINDOWS.map((window) => window.map((hour) => {
    const d = asZonedDate(now, hour);
    const suffix = dayParts(d, timeZone).join("-") === localDay ? "" : ` (${date.format(d)})`;
    return format.format(d) + suffix;
  }).join(" – "));
}
