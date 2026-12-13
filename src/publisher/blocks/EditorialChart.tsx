import { chartScale, type ChartData } from "./editorialBlocks";
import { articleChartLocale } from "./chartLocale";
import styles from "./EditorialChart.module.css";

export function EditorialChart({ data, language = "pt", scaleBounds }: { data: ChartData; language?: string; scaleBounds?: readonly [number, number] }) {
  const { unit, scroll, values, lang, dir, show } = articleChartLocale(language);
  const scale = chartScale(scaleBounds
    ? [...data.points, ...scaleBounds.map((value) => ({ label: "", value }))]
    : data.points);
  const count = data.points.length;
  const width = Math.max(440, count * 85 + 72);
  const left = 58, right = width - 12;
  const plotTop = 26, plotBottom = 200;
  const lane = (right - left) / count;
  const barWidth = Math.min(48, lane * .56);
  const depth = Math.min(7, barWidth * .16);
  const normalized = (value: number) => (value - scale.lower) / (scale.upper - scale.lower);
  const yOf = (value: number) => plotBottom - normalized(value) * (plotBottom - plotTop);
  const zero = yOf(0);

  return (
    <figure className={styles.frame} data-publisher-chart lang={lang} dir={dir}>
      <figcaption>
        <strong>{data.title}</strong>
        {data.unit && <span>{unit}: <bdi>{data.unit}</bdi></span>}
      </figcaption>
      <div className={styles.scroller} tabIndex={count > 5 ? 0 : undefined} role={count > 5 ? "region" : undefined} aria-label={count > 5 ? scroll : undefined} dir="ltr">
        <div className={styles.canvas} style={count > 5 ? { minWidth: count * 66 } : undefined} dir="ltr">
          <svg viewBox={`0 0 ${width} 220`} aria-hidden="true" focusable="false">
            {scale.ticks.filter((tick) => tick !== 0).map((tick) => {
              const y = yOf(tick);
              return <g key={tick}><line x1={left} x2={right} y1={y} y2={y} className={styles.grid} /><text className={styles.tick} x={left - 7} y={y + 4} textAnchor="end">{show(tick, true)}</text></g>;
            })}
            {data.points.map(({ label, value }, i) => {
              const x = left + (i + .5) * lane - barWidth / 2;
              const level = yOf(value);
              const top = Math.min(level, zero), bottom = Math.max(level, zero);
              return <g key={`${label}-${i}`} data-negative={value < 0 || undefined}>
                {value !== 0 ? <>
                  <path d={`M${x+barWidth} ${top}l${depth} ${-depth}v${bottom-top}l${-depth} ${depth}Z`} className={styles.side} />
                  <path d={`M${x} ${level}l${depth} ${-depth}h${barWidth}l${-depth} ${depth}Z`} className={styles.cap} />
                  <rect x={x} y={top} width={barWidth} height={Math.max(0, bottom-top)} className={styles.face} />
                </> : <circle cx={x + barWidth/2} cy={zero} r={2} className={styles.zeroMarker} />}
              </g>;
            })}
            <line x1={left} x2={right} y1={zero} y2={zero} className={styles.zero} data-chart-baseline />
            <text className={styles.zeroTick} x={left - 7} y={zero + 4} textAnchor="end">{show(0)}</text>
          </svg>
          <ol className={styles.labels} aria-label={values} style={{ gridTemplateColumns: `repeat(${count},minmax(0,1fr))`, paddingInlineStart: `${left / width * 100}%`, paddingInlineEnd: `${(width-right)/width * 100}%` }}>
            {data.points.map(({ label, value }, i) => <li key={i} dir="auto" data-negative={value < 0 || undefined}>
              <strong><bdi>{show(value)}</bdi></strong><span>{label}</span>
            </li>)}
          </ol>
        </div>
      </div>
    </figure>
  );
}
