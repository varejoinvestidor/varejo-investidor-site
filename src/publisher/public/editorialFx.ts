export const FX_MIN = -100;
export const FX_MAX = 300;
export const FX_START = 100;
export const FX_EXAMPLE = { asset: 10, currency: -8 } as const;

export function parseEditorialRate(raw: string) {
  const numeralSets = ["٠١٢٣٤٥٦٧٨٩", "۰۱۲۳۴۵۶۷۸۹", "०१२३४५६७८९", "০১২৩৪৫৬৭৮৯", "๐๑๒๓๔๕๖๗๘๙"];
  const normalized = raw.normalize("NFKC").replace(/[\u061c\u200e\u200f]/gu, "").trim().replace(/[٠-٩۰-۹०-९০-৯๐-๙]/gu, (digit) =>
    String(numeralSets.find((set) => set.includes(digit))?.indexOf(digit) ?? digit))
    .replace(/^[−–]/u, "-").replace(/[,٫]/u, ".");
  if (!/^[+-]?(?:\d{1,3}(?:\.\d{0,6})?|\.\d{1,6})$/u.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= FX_MIN && value <= FX_MAX ? value : null;
}

export function combineEditorialFx(asset: number, currency: number) {
  if (![asset, currency].every((input) => Number.isFinite(input) && input >= FX_MIN && input <= FX_MAX)) return null;
  const assetFactor = 1 + asset / 100;
  const currencyFactor = 1 + currency / 100;
  const combined = assetFactor * currencyFactor;
  return { assetFactor, currencyFactor, returnRate: (combined - 1) * 100, end: combined * FX_START };
}
