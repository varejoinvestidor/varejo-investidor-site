"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./EliteReportCharts.module.css";
import type { Locale } from "../../i18n";

function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "pt" ? "pt-BR" : locale).format(value);
}

function formatPips(value: number, locale: Locale, unit = "pips") {
  return `${value > 0 ? "+" : ""}${formatNumber(value, locale)} ${unit.toLocaleLowerCase(locale)}`;
}

type BarItem = { year: number; signals: number; assets: string[] };
type AreaItem = { year: number; value: number; signals: number };

export function InstitutionalChartFrame({ title, children, footer }: { title: string; children: ReactNode; footer?: string }) {
  return (
    <article className={styles.panel}>
      <h3 className={styles.heading}>{title}</h3>
      <div className="mt-4 min-w-0">{children}</div>
      {footer ? <p className={styles.note}>{footer}</p> : null}
    </article>
  );
}

/** Barras anuais, traços finos (espelho admin). */
export function PremiumAnnualBarChart({
  data,
  locale,
  onSelect,
  selectedYear,
  signalLabel,
  title,
  footer,
}: {
  data: BarItem[];
  locale: Locale;
  onSelect: (year: number) => void;
  selectedYear: number;
  signalLabel?: string;
  title: string;
  footer?: string;
}) {
  const max = Math.max(...data.map((item) => item.signals), 1);

  return (
    <InstitutionalChartFrame title={title} footer={footer}>
      <div data-report-chart="annual" className={styles.annual}>
        {data.map((item) => {
          const ratio = item.signals / max;
          const detail = `${item.year}: ${formatNumber(item.signals, locale)} ${signalLabel ?? (locale === "pt" ? "sinais" : locale === "es" ? "señales" : "signals")}${item.assets.length ? ` | ${item.assets.join(", ")}` : ""}`;
          return (
            <button
              key={item.year}
              type="button"
              aria-label={detail}
              aria-pressed={selectedYear === item.year}
              title={detail}
              onClick={() => onSelect(item.year)}
              style={{ "--bar-share": `${ratio * 100}%`, "--bar-height": `${ratio * 126}px` } as CSSProperties}
              className={styles.annualRow}
            >
              <span className={styles.annualYear}>{item.year}</span>
              <span aria-hidden="true" className={styles.annualTrack}><span /></span>
              <span className={styles.annualValue}>{formatNumber(item.signals, locale)}</span>
            </button>
          );
        })}
      </div>
    </InstitutionalChartFrame>
  );
}

function smoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length < 2) return "";
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function PremiumCumulativeAreaChart({
  data,
  locale,
  title,
  pipLabel,
}: {
  data: AreaItem[];
  locale: Locale;
  title: string;
  pipLabel?: string;
}) {
  const gradientId = useId();
  const width = 100;
  const height = 58;
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const span = max - min || 1;

  const points = data.map((d, i) => ({
    x: data.length === 1 ? 50 : 2 + (i / (data.length - 1)) * (width - 4),
    y: height - ((d.value - min) / span) * (height - 8) - 4,
    ...d,
  }));

  const linePath = smoothPath(points);
  const zeroY = height - ((0 - min) / span) * (height - 8) - 4;
  const areaPath = linePath ? `${linePath} L ${points.at(-1)?.x} ${zeroY} L ${points[0].x} ${zeroY} Z` : "";

  return (
    <InstitutionalChartFrame title={title}>
      <svg viewBox={`0 0 ${width} ${height}`} data-report-chart="cumulative" className="block h-auto max-h-52 w-full min-w-0" role="img" aria-label={title}>
        <desc>{data.map((item) => `${item.year}: ${formatPips(item.value, locale, pipLabel)}`).join("; ")}</desc>
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--chart-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.33, 0.66].map((t) => (
          <line
            key={t}
            x1="0"
            x2={width}
            y1={height * t}
            y2={height * t}
            stroke="var(--chart-line)"
            strokeWidth="0.12"
          />
        ))}
        <line x1="0" x2={width} y1={zeroY} y2={zeroY} stroke="var(--chart-muted)" strokeWidth="0.25" strokeDasharray="1 1" />
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} fill="none" stroke="var(--chart-accent)" strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <circle key={p.year} cx={p.x} cy={p.y} r="1.15" fill={p.value > 0 ? "var(--chart-positive)" : p.value < 0 ? "var(--chart-negative)" : "var(--chart-muted)"} stroke="var(--chart-surface)" strokeWidth="0.35">
            <title>{`${p.year}: ${formatPips(p.value, locale, pipLabel)}`}</title>
          </circle>
        ))}
      </svg>
      <dl className={styles.resultValues}>
        {data.map((item) => (
          <div key={item.year} className={styles.resultRow}>
            <dt>{item.year}</dt>
            <dd data-result-tone={item.value > 0 ? "positive" : item.value < 0 ? "negative" : "neutral"}>{formatPips(item.value, locale, pipLabel)}</dd>
          </div>
        ))}
      </dl>
    </InstitutionalChartFrame>
  );
}

export function PremiumDonutChart({
  data,
  title,
  locale = "pt",
  signalLabel,
}: {
  data: Array<{ label: string; value: number; color: string }>;
  title: string;
  locale?: Locale;
  signalLabel?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const countLabel = signalLabel ?? (locale === "pt" ? "sinais" : locale === "es" ? "señales" : "signals");
  const radius = 58;
  const stroke = 11;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <InstitutionalChartFrame title={title}>
      <div data-report-chart="donut" className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[minmax(0,180px)_minmax(0,1fr)] md:items-center">
        <svg viewBox="0 0 160 160" className="mx-auto block h-auto w-full max-w-40" aria-hidden="true">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--chart-line)" strokeWidth={stroke} />
          {data.map((slice) => {
            const length = total > 0 ? (slice.value / total) * circumference : 0;
            const pct = total ? Math.round((slice.value / total) * 100) : 0;
            const node = (
              <circle
                key={slice.label}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={stroke}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 80 80)"
                strokeLinecap="round"
              >
                <title>{`${slice.label}: ${formatNumber(slice.value, locale)} ${countLabel} (${pct}%)`}</title>
              </circle>
            );
            offset += length;
            return node;
          })}
          <text x="80" y="76" textAnchor="middle" fill="var(--chart-text)" fontSize="18" fontWeight="700">
            {formatNumber(total, locale)}
          </text>
          <text x="80" y="94" textAnchor="middle" fill="var(--chart-muted)" fontSize="9">
            {countLabel}
          </text>
        </svg>
        <span className="sr-only">{formatNumber(total, locale)} {countLabel}</span>
        <ul className="grid min-w-0 grid-cols-1 gap-1.5">
          {data.map((item) => (
            <li
              key={item.label}
              className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[color:var(--chart-line)] py-2 last:border-0"
            >
              <span className="flex min-w-0 items-center gap-2 break-words text-sm font-semibold text-[color:var(--chart-text)]">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
              <span className="whitespace-nowrap font-mono text-sm font-black tabular-nums text-[color:var(--chart-text)]">
                <span>{formatNumber(item.value, locale)}</span>
                <span className="mx-1.5 text-[color:var(--chart-muted)]">·</span>
                <span className="text-[color:var(--chart-muted)]">{total ? Math.round((item.value / total) * 100) : 0}%</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </InstitutionalChartFrame>
  );
}
