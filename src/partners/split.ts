export const DEFAULT_COMMERCIAL = { affiliate: 40, leader: 20, house: 40 } as const;
export const DEFAULT_EQUITY = 20;

export function ratesValid(affiliate: number, leader: number, house: number) {
  return [affiliate,leader,house].every(v=>Number.isFinite(v)&&v>=0&&v<=100&&Math.abs(v*100-Math.round(v*100))<1e-7) && [affiliate,leader,house].reduce((sum,v)=>sum+Math.round(v*100),0)===10000;
}

export function splitCommercial(gross: number, rates: { affiliate: number; leader: number; house: number } = DEFAULT_COMMERCIAL) {
  const base = Math.max(0, gross);
  const affiliate = base * (rates.affiliate / 100);
  const leader = base * (rates.leader / 100);
  const house = base * (rates.house / 100);
  return { gross: base, affiliate, leader, house, monthly: base, annual: base * 12 };
}

export function indirectEquity(individualPercent: number, companyStake = DEFAULT_EQUITY) {
  const individual = Math.max(0, individualPercent) / 100;
  const stake = Math.max(0, companyStake) / 100;
  return individual * stake;
}

export function equityIllustration(valuation: number, individualPercent: number, companyStake = DEFAULT_EQUITY) {
  const base = Math.max(0, valuation);
  const companyValue = Math.round(base * (companyStake / 100) * 100) / 100;
  const indirect = indirectEquity(individualPercent, companyStake);
  return {
    companyValue,
    indirectPercent: Math.round(indirect * 100 * 1e6) / 1e6,
    personalValue: Math.round(base * indirect * 100) / 100,
  };
}
