"use client";

import styles from "./EliteReportCharts.module.css";
import type { Locale } from "../../i18n";

type HeatmapCell = {
  year: number;
  monthIndex: number;
  signals: number;
  pips: number;
};

export function EliteMonthlyHeatmap({
  years,
  locale,
  selectedYear,
  selectedMonthIndex,
  yearLabel,
  signalLabel,
  noReportLabel,
  pipLabel = "pips",
  getCell,
  onYearSelect,
  onSelect,
}: {
  years: number[];
  locale: Locale;
  selectedYear: number;
  selectedMonthIndex: number | undefined;
  yearLabel: string;
  signalLabel?: string;
  noReportLabel?: string;
  pipLabel?: string;
  getCell: (year: number, monthIndex: number) => HeatmapCell | null;
  onYearSelect: (year: number) => void;
  onSelect: (cell: HeatmapCell) => void;
}) {
  const number = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : locale);
  const short = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC", calendar: "gregory" });
  const long = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC", calendar: "gregory" });
  const months = Array.from({ length: 12 }, (_, index) => new Date(Date.UTC(2020, index, 1)));
  const unavailable = noReportLabel ?? (locale === "pt" ? "Sem relatório" : locale === "es" ? "Sin informe" : "No report");
  const signals = signalLabel ?? (locale === "pt" ? "sinais" : locale === "es" ? "señales" : "signals");

  if (!years.length) return <p className="text-sm text-paper/60">{unavailable}</p>;

  const displayedYear = years.includes(selectedYear) ? selectedYear : years.at(-1)!;

  function renderMonth(year: number, month: Date, monthIndex: number, compact: boolean) {
    const row = getCell(year, monthIndex);
    const tone = !row ? "missing" : row.pips > 0 ? "positive" : row.pips < 0 ? "negative" : "neutral";
    const sign = row ? row.pips > 0 ? "+" : row.pips < 0 ? "−" : "" : "";
    const trend = sign ? ` (${sign} ${pipLabel.toLocaleLowerCase(locale)})` : "";
    const name = `${long.format(month)} ${year}: ${row ? `${number.format(row.signals)} ${signals}${trend}` : unavailable}`;
    const selected = year === selectedYear && monthIndex === selectedMonthIndex;
    const shared = compact
      ? "flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5"
      : "flex min-h-8 min-w-0 items-center justify-center px-0.5";
    const value = row ? number.format(row.signals) : "—";
    const content = (
      <>
        {compact ? <span className="max-w-full break-words text-[11px] font-bold leading-tight text-[color:var(--chart-muted)]">{short.format(month)}</span> : null}
        <span className="font-mono text-xs font-black tabular-nums">{sign ? <span aria-hidden="true">{sign} </span> : null}{value}</span>
      </>
    );

    if (!row) {
      return (
        <span key={monthIndex} title={name} className={`${shared} ${styles.monthCell}`} data-result-tone={tone}>
          {content}
          <span className="sr-only">{name}</span>
        </span>
      );
    }

    return (
      <button
        key={monthIndex}
        type="button"
        aria-label={name}
        aria-pressed={selected}
        title={name}
        onClick={() => onSelect(row)}
        className={`${shared} ${styles.monthCell}`}
        data-result-tone={tone}
      >
        {content}
      </button>
    );
  }

  return (
    <div data-report-chart="monthly" className="min-w-0">
      <div className="min-w-0 2xl:hidden">
        <label className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs font-bold text-[color:var(--chart-text)]">
          {yearLabel}
          <select
            value={displayedYear}
            onChange={(event) => onYearSelect(Number(event.target.value))}
            className={styles.yearSelect}
          >
            {years.map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
        <div data-report-month-grid className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {months.map((month, index) => renderMonth(displayedYear, month, index, true))}
        </div>
      </div>
      <div className="hidden min-w-0 2xl:block">
        <div className="grid grid-cols-[3.1rem_repeat(12,minmax(0,1fr))] gap-1">
          <span />
          {months.map((m, index) => (
            <span key={index} title={long.format(m)} className="truncate text-center text-[9px] font-bold uppercase text-[color:var(--chart-muted)]">
              {short.format(m)}
            </span>
          ))}
          {years.map((year) => (
            <div key={year} className="contents">
              <span className="self-center font-mono text-xs font-black text-[color:var(--chart-text)]">{year}</span>
              {months.map((month, index) => renderMonth(year, month, index, false))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
