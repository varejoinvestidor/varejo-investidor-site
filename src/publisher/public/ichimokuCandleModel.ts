import { candleFixture } from "./ichimokuCandleFixture";

export type Candle = readonly [open: number, high: number, low: number, close: number];
export type Scenario = keyof typeof candleFixture;
export type CandlePoint = {
  open: number; high: number; low: number; close: number;
  tenkan: number; kijun: number; spanA: number; spanB: number;
};
export const visibleCandles = 24;
export const periods = { tenkan: 9, kijun: 26, spanB: 52, displacement: 26 } as const;

function midpoint(rows: readonly Candle[], at: number, interval: number) {
  const window = rows.slice(at - interval + 1, at + 1);
  return (Math.max(...window.map((c) => c[1])) + Math.min(...window.map((c) => c[2]))) / 2;
}
export function countCandles(rows: readonly Candle[]): CandlePoint[] {
  const start = rows.length - visibleCandles;
  if (start < periods.spanB - 1 + periods.displacement ||
      rows.some(([o, h, l, c]) => ![o, h, l, c].every(Number.isFinite) || l > Math.min(o, c) || h < Math.max(o, c))) return [];
  return rows.slice(start).map(([open, high, low, close], index) => {
    const at = start + index, source = at - periods.displacement;
    return {
      open, high, low, close,
      tenkan: midpoint(rows, at, periods.tenkan),
      kijun: midpoint(rows, at, periods.kijun),
      spanA: (midpoint(rows, source, periods.tenkan) + midpoint(rows, source, periods.kijun)) / 2,
      spanB: midpoint(rows, source, periods.spanB),
    };
  });
}
export const candlesByScenario = { aligned: countCandles(candleFixture.aligned), inside: countCandles(candleFixture.inside) };
export const ichimokuExampleValid =
  candlesByScenario.aligned.length === visibleCandles && candlesByScenario.inside.length === visibleCandles &&
  candlesByScenario.aligned.every(({close, spanA, spanB}) => close > Math.max(spanA, spanB)) &&
  candlesByScenario.inside.every(({close, spanA, spanB}) => close >= Math.min(spanA, spanB) && close <= Math.max(spanA, spanB));
