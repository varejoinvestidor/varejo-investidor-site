export const forexPairs = {
  "EUR/USD": { quote: "USD", pip: 0.0001 }, "GBP/USD": { quote: "USD", pip: 0.0001 },
  "AUD/USD": { quote: "USD", pip: 0.0001 }, "NZD/USD": { quote: "USD", pip: 0.0001 },
  "USD/JPY": { quote: "JPY", pip: 0.01 }, "EUR/JPY": { quote: "JPY", pip: 0.01 },
  "GBP/JPY": { quote: "JPY", pip: 0.01 }, "USD/CHF": { quote: "CHF", pip: 0.0001 },
  "USD/CAD": { quote: "CAD", pip: 0.0001 }, "EUR/GBP": { quote: "GBP", pip: 0.0001 },
} as const;
export type ForexPair = keyof typeof forexPairs;

export function positive(value: number) {
  return Number.isFinite(value) && value > 0 ? value : Number.NaN;
}

export function pipPerLot(pair: ForexPair, account: string, quoteToAccount: number, units = 100_000) {
  const spec = forexPairs[pair];
  if (!spec) return Number.NaN;
  const rate = account === spec.quote ? 1 : positive(quoteToAccount);
  return positive(positive(units) * spec.pip * rate);
}

export function modeledLot(capital: number, percentage: number, stop: number, perLot: number) {
  if (percentage > 100) return Number.NaN;
  return positive((positive(capital) * positive(percentage) / 100) / (positive(stop) * positive(perLot)));
}
