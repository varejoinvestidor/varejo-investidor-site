/** Annual returns are effective, not nominal APR. Payments are monthly and constant. */
export type ContributionTiming = "end" | "start";

export const annualRateLimits = { min: -99, max: 100 } as const;
export const inflationLimits = { min: -90, max: 100 } as const;
export const moneyLimit = 1_000_000_000_000;
export const yearsLimit = 100;

export const clampFinite = (value: number, min: number, max: number, fallback = 0) =>
  Math.min(max, Math.max(min, Number.isFinite(value) ? value : fallback));
export const safeAnnualPercent = (value: number) => clampFinite(value, annualRateLimits.min, annualRateLimits.max);
export const safeInflationPercent = (value: number) => clampFinite(value, inflationLimits.min, inflationLimits.max);
export const realAnnualRate = (nominal: number, inflation: number) => (nominal - inflation) / (1 + inflation);

export function monthlyEffectiveRate(annual: number) {
  return Math.expm1(Math.log1p(annual) / 12);
}

export function monthlyFactors(annual: number, months: number, timing: ContributionTiming = "end") {
  const monthlyLog = Math.log1p(annual) / 12;
  const monthlyRate = Math.expm1(monthlyLog);
  const gain = Math.expm1(months * monthlyLog);
  const growth = Math.exp(months * monthlyLog);
  const annuity = (monthlyRate === 0 ? months : gain / monthlyRate) * (timing === "start" ? 1 + monthlyRate : 1);
  return { growth, annuity, monthlyRate };
}

export function calculateYear(initial: number, monthly: number, annualReturn: number, inflation: number, year: number, timing: ContributionTiming = "end") {
  const months = year * 12;
  const totalContributed = initial + monthly * months;
  // Constant-principal benchmark; contributions are added without interest by design.
  const simpleFinal = totalContributed + initial * annualReturn * year;
  const { growth, annuity } = monthlyFactors(annualReturn, months, timing);
  const compoundFinal = initial * growth + monthly * annuity;
  const realFinal = compoundFinal * Math.exp(-year * Math.log1p(inflation));
  return { year, totalContributed, simpleFinal, compoundFinal, realFinal };
}

export function retirementPlan(wealth: number, withdrawal: number, annualReturn: number, inflation: number, years: number) {
  const annualReal = realAnnualRate(annualReturn, inflation);
  const monthlyRate = monthlyEffectiveRate(annualReal);
  const monthlyLog = Math.log1p(annualReal) / 12;
  const horizonMonths = years * 12;
  const yieldOnly = Math.max(0, wealth * monthlyRate);
  // Perpetuity amount and finite annuity both use actual monthly real rates.
  const yieldOnlyRequired = withdrawal === 0 ? 0 : monthlyRate > 0 ? withdrawal / monthlyRate : null;
  const finiteFactor = monthlyRate === 0 ? horizonMonths : -Math.expm1(-horizonMonths * monthlyLog) / monthlyRate;
  const drawdownRequired = withdrawal === 0 ? 0 : withdrawal * finiteFactor;
  const durationMonths = wealth <= 0 ? 0
    : withdrawal === 0 ? Infinity
    : monthlyRate === 0 ? wealth / withdrawal
    : monthlyRate > 0 && withdrawal <= wealth * monthlyRate ? Infinity
    : -Math.log1p(-wealth * monthlyRate / withdrawal) / monthlyLog;
  // Near an exact integer month, ignore binary floating point error.
  const closestMonth = Math.round(durationMonths);
  const duration = Number.isFinite(durationMonths) && Math.abs(durationMonths - closestMonth) < 1e-8 ? closestMonth : durationMonths;
  const lastsHorizon = duration >= horizonMonths || (withdrawal === 0 && wealth === 0);
  const capitalEndsYear = wealth === 0 && withdrawal > 0 ? 0
    : withdrawal > 0 && Number.isFinite(duration) && duration <= horizonMonths ? Math.ceil(duration / 12) : null;
  const rows = [{ year: 0, wealth }];
  let remaining = wealth;
  for (let month = 1; month <= horizonMonths; month += 1) {
    const calculated = remaining * (1 + monthlyRate) - withdrawal;
    remaining = month >= duration || calculated < 0 ? 0 : calculated;
    if (month % 12 === 0) rows.push({ year: month / 12, wealth: remaining });
  }
  return {
    annualReal, monthlyRate, yieldOnly, yieldOnlyRequired, drawdownRequired, durationMonths: duration,
    lastsHorizon, preservesCapital: (monthlyRate >= 0 || wealth === 0) && yieldOnly >= withdrawal,
    capitalEndsYear, rows,
  };
}
