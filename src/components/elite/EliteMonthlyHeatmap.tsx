"use client";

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
  getCell,
  onYearSelect,
  onSelect,
}: {
  years: number[];
  locale: Locale;
  selectedYear: number;
  selectedMonthIndex: number | undefined;
  yearLabel: string;
  getCell: (year: number, monthIndex: number) => HeatmapCell | null;
  onYearSelect: (year: number) => void;
  onSelect: (cell: HeatmapCell) => void;
}) {
  const number = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : locale);
  const short = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const long = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  const months = Array.from({ length: 12 }, (_, index) => new Date(Date.UTC(2020, index, 1)));
  const unavailable = locale === "pt" ? "Sem relatório" : locale === "es" ? "Sin informe" : "No report";
  const signals = locale === "pt" ? "sinais" : locale === "es" ? "señales" : "signals";

  if (!years.length) return <p className="text-sm text-paper/60">{unavailable}</p>;

  const displayedYear = years.includes(selectedYear) ? selectedYear : years.at(-1)!;

  function renderMonth(year: number, month: Date, monthIndex: number, compact: boolean) {
    const row = getCell(year, monthIndex);
    const name = `${long.format(month)} ${year}: ${row ? `${number.format(row.signals)} ${signals}` : unavailable}`;
    const selected = year === selectedYear && monthIndex === selectedMonthIndex;
    const shared = compact
      ? "flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5"
      : "flex min-h-8 min-w-0 items-center justify-center px-0.5";
    const value = row ? number.format(row.signals) : "—";
    const content = (
      <>
        {compact ? <span className="max-w-full break-words text-[11px] font-bold leading-tight text-paper/70">{short.format(month)}</span> : null}
        <span className="font-mono text-xs font-black tabular-nums">{value}</span>
      </>
    );

    if (!row) {
      return (
        <span key={monthIndex} title={name} className={`${shared} rounded border border-paper/10 bg-paper/[0.02] text-paper/45`}>
          {content}
          <span className="sr-only">{name}</span>
        </span>
      );
    }

    const tone = row.pips > 0
      ? "border-rise/35 bg-rise/14 text-rise"
      : row.pips < 0
        ? "border-fall/35 bg-fall/12 text-fall"
        : "border-gold/25 bg-gold/10 text-gold";
    return (
      <button
        key={monthIndex}
        type="button"
        aria-label={name}
        aria-pressed={selected}
        title={name}
        onClick={() => onSelect(row)}
        className={`${shared} rounded border text-center transition hover:brightness-110 aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold ${tone}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div data-report-chart="monthly" className="min-w-0">
      <div className="min-w-0 2xl:hidden">
        <label className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs font-bold text-paper/75">
          {yearLabel}
          <select
            value={displayedYear}
            onChange={(event) => onYearSelect(Number(event.target.value))}
            className="min-h-11 max-w-full rounded border border-gold/30 bg-ink px-3 py-2 font-mono text-sm font-black text-paper"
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
            <span key={index} title={long.format(m)} className="truncate text-center text-[9px] font-bold uppercase text-paper/65">
              {short.format(m)}
            </span>
          ))}
          {years.map((year) => (
            <div key={year} className="contents">
              <span className="self-center font-mono text-xs font-black text-gold">{year}</span>
              {months.map((month, index) => renderMonth(year, month, index, false))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
