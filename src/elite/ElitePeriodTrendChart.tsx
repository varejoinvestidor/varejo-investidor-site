"use client";

import { useMemo, useState } from "react";
import { formatPipsDisplay } from "./pips";
import type { EliteOperationRow } from "./types";
import { buildPeriodDailyTrend, type PeriodTrendPoint } from "./traderPerformance";

function MultiMetricLineChart({ data, compact }: { data: PeriodTrendPoint[]; compact?: boolean }) {
  if (!data.length) {
    return (
      <p className="flex min-h-[140px] items-center justify-center rounded-lg border border-dashed border-line/20 text-sm text-paper/40">
        Sem dados no período.
      </p>
    );
  }

  const width = 100;
  const height = compact ? 48 : 64;
  const maxSignals = Math.max(...data.map((d) => d.signals), 1);
  const maxCum = Math.max(...data.map((d) => Math.abs(d.cumulativePips)), 1);
  const minCum = Math.min(...data.map((d) => d.cumulativePips), 0);
  const cumSpan = maxCum - minCum || 1;

  const signalPoints = data.map((d, i) => {
    const x = data.length === 1 ? 50 : (i / (data.length - 1)) * width;
    const y = height - (d.signals / maxSignals) * (height - 10) - 5;
    return { x, y, d };
  });

  const pipsPoints = data.map((d, i) => {
    const x = data.length === 1 ? 50 : (i / (data.length - 1)) * width;
    const y = height - ((d.cumulativePips - minCum) / cumSpan) * (height - 10) - 5;
    return { x, y, d };
  });

  const winPoints = data.map((d, i) => {
    const x = data.length === 1 ? 50 : (i / (data.length - 1)) * width;
    const y = height - (d.winRate / 100) * (height - 10) - 5;
    return { x, y, d };
  });

  const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <figure>
      <svg viewBox={`0 0 ${width} ${height}`} className={compact ? "h-36 w-full" : "h-52 w-full"} role="img" aria-label="Tendência diária">
        {[0.25, 0.5, 0.75].map((step) => (
          <line
            key={step}
            x1={0}
            x2={width}
            y1={height * step}
            y2={height * step}
            stroke="currentColor"
            strokeOpacity={0.18}
            strokeWidth={0.35}
          />
        ))}
        {signalPoints.map((p) => (
          <rect
            key={`bar-${p.d.label}`}
            x={p.x - 1.15}
            y={p.y}
            width={2.3}
            height={height - p.y - 2}
            className="elite-trend-bar"
            rx={0.3}
          >
            <title>{`${p.d.label}: ${p.d.signals} sinal(is)`}</title>
          </rect>
        ))}
        <polyline points={poly(pipsPoints)} fill="none" className="elite-trend-pips" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={poly(winPoints)} fill="none" className="elite-trend-win" strokeWidth={1.35} strokeDasharray="2.2 1.3" strokeLinecap="round" />
        {pipsPoints.map((p) => (
          <circle key={`pip-${p.d.label}`} cx={p.x} cy={p.y} r="0.9" fill="#0f8f56">
            <title>{`${p.d.label}: ${formatPipsDisplay(p.d.cumulativePips)} acumulado`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-paper/50">
        <span>
          <span className="elite-trend-swatch-bar inline-block h-2 w-3 align-middle" /> Sinais / dia
        </span>
        <span>
          <span className="elite-trend-swatch-pips inline-block h-0.5 w-4 align-middle" /> Pips acumulados
        </span>
        <span>
          <span className="elite-trend-swatch-win inline-block h-0.5 w-4 align-middle" /> Taxa de acerto %
        </span>
      </figcaption>
      <div className="mt-2 flex flex-wrap justify-between gap-1 font-mono text-[9px] text-paper/40">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </figure>
  );
}

export function ElitePeriodTrendChart({
  operations,
  variant = "admin",
  snapshotTrend,
}: {
  operations?: EliteOperationRow[];
  snapshotTrend?: Record<"week" | "month", PeriodTrendPoint[]>;
  variant?: "admin" | "public";
}) {
  const [range, setRange] = useState<"week" | "month">("week");
  const trend = useMemo(() => snapshotTrend?.[range] ?? buildPeriodDailyTrend(operations ?? [], range), [operations, range, snapshotTrend]);

  const totals = useMemo(() => {
    const signals = trend.reduce((s, d) => s + d.signals, 0);
    const closed = trend.reduce((s, d) => s + d.closed, 0);
    const wins = trend.reduce((s, d) => s + d.wins, 0);
    return {
      signals,
      winRate: closed ? `${((wins / closed) * 100).toFixed(1)}%` : "—",
      pips: trend.length ? trend[trend.length - 1].cumulativePips : 0,
    };
  }, [trend]);

  return (
    <section
      className={`elite-trend-chart rounded-xl border border-gold/18 bg-black/30 p-4 md:p-5 ${variant === "public" ? "mt-8" : ""}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gold">Tendência no período</h3>
          <p className="mt-1.5 max-w-xl text-[11px] leading-relaxed text-paper/48">
            Sinais por dia, pips acumulados (fechados) e taxa de acerto. Base: datas das operações públicas.
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-md border border-white/10 bg-black/20 px-2.5 py-1.5 text-xs">
          <span className="font-bold uppercase tracking-wide text-paper/45">Período</span>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as "week" | "month")}
            className="bg-transparent font-mono text-paper outline-none"
          >
            <option value="week">Últimos 7 dias</option>
            <option value="month">Mês atual</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-paper/60">
        <span>
          Sinais: <strong className="font-mono text-gold">{totals.signals}</strong>
        </span>
        <span>
          Taxa (fechados): <strong className="font-mono text-rise">{totals.winRate}</strong>
        </span>
        <span>
          Pips no período:{" "}
          <strong className={`font-mono ${totals.pips >= 0 ? "text-rise" : "text-fall"}`}>{formatPipsDisplay(totals.pips)}</strong>
        </span>
      </div>

      <div className="elite-trend-plot mt-4 rounded-lg border border-white/8 bg-black/15 p-3 md:p-4">
        <MultiMetricLineChart data={trend} />
      </div>
    </section>
  );
}
