"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import s from "./IchimokuExploded.module.css";

import { ichimokuDiagram, ichimokuLayerText, isIchimokuRolloutLocale, type IchimokuLang as Lang } from "../../data/ichimokuRolloutUi";
type Layer = "tenkan" | "kijun" | "spanA" | "spanB" | "chikou";
type Point = [number, number];
const last = 111;
const first = 75;
const end = last + 26;
const candles = Array.from({ length: last + 1 }, (_, i) => {
  const close = 100 + i * .046 + 5 * Math.sin(i / 7.3) + 1.35 * Math.cos(i / 2.7);
  const open = close + 1.42 * Math.sin(i * 1.59);
  return { close, open, high: Math.max(close, open) + .73, low: Math.min(close, open) - .81 };
});
const mid = (i: number, period: number) => {
  const n = candles.slice(i - period + 1, i + 1);
  return (Math.max(...n.map((c) => c.high)) + Math.min(...n.map((c) => c.low))) / 2;
};
const tenkan = candles.map((_, i) => i >= 8 ? mid(i, 9) : NaN);
const kijun = candles.map((_, i) => i >= 25 ? mid(i, 26) : NaN);
const spanA = candles.map((_, i) => (tenkan[i] + kijun[i]) / 2);
const spanB = candles.map((_, i) => i >= 51 ? mid(i, 52) : NaN);
const values: Record<Layer, number[]> = { tenkan, kijun, spanA, spanB, chikou: candles.map((c) => c.close) };
const layers = [
  { key: "tenkan", name: "Tenkan-sen", pt: "Ponto médio da máxima e da mínima dos últimos 9 períodos, sem deslocamento.", en: "Midpoint of the highest high and lowest low over the last 9 periods, unshifted.", z: 69, shift: 0 },
  { key: "kijun", name: "Kijun-sen", pt: "Ponto médio da máxima e da mínima dos últimos 26 períodos, sem deslocamento.", en: "Midpoint of the highest high and lowest low over the last 26 periods, unshifted.", z: 132, shift: 0 },
  { key: "spanA", name: "Senkou Span A", pt: "Média entre Tenkan e Kijun, desenhada 26 períodos à frente; forma uma borda da nuvem.", en: "Average of Tenkan and Kijun, plotted 26 periods forward; forms one cloud boundary.", z: 195, shift: 26 },
  { key: "spanB", name: "Senkou Span B", pt: "Ponto médio da máxima e da mínima dos últimos 52 períodos, desenhado 26 à frente; forma a outra borda.", en: "Midpoint of the highest high and lowest low over the last 52 periods, plotted 26 forward; forms the other boundary.", z: 195, shift: 26 },
  { key: "chikou", name: "Chikou Span", pt: "Fechamento atual desenhado 26 períodos para trás, para comparar com o contexto passado.", en: "Current close plotted 26 periods back to compare against earlier conditions.", z: 258, shift: -26 },
] as const;
const byKey = (key: Layer) => layers.find(l => l.key === key)!;
const angleBounds = { heading: [-38, 38], tilt: [14, 52] } as const;
const defaultAngle = { heading: 24, tilt: 28 };
type Angle = typeof defaultAngle;
const clamp = (v: number, [low, high]: readonly [number, number]) => Math.max(low, Math.min(high, v));

const coords = ([x,y]: Point) => `${x.toFixed(2)},${y.toFixed(2)}`;
const asPath = (points: Point[], close = false) => `${points.map((p, i) => `${i ? "L" : "M"}${coords(p)}`).join(" ")}${close ? " Z" : ""}`;
const offset = (key: Layer, exploded: boolean) => exploded ? byKey(key).z : 0;

export function IchimokuExploded({lang}: {lang: Lang}) {
  const [exploded, setExploded] = useState(true);
  const [selected, setSelected] = useState<Layer | null>(null);
  const [angle, setAngle] = useState<Angle>(defaultAngle);
  const [dragEnabled, setDragEnabled] = useState(false);
  const drag = useRef<{ id: number; x: number; y: number; angle: Angle } | null>(null);
  const id = useId();
  const heading = angle.heading * Math.PI / 180;
  const tilt = angle.tilt * Math.PI / 180;
  const run = 282 * Math.cos(heading);
  const depthWidth = 52 + 54 * Math.sin(heading);
  const rise = 76 * Math.sin(tilt);
  const skew = 83 * Math.sin(heading) * Math.sin(tilt);
  const xStart = 211 - (run + depthWidth) / 2;
  const lift = .8 + .22 * Math.cos(tilt);
  function project(time: number, value: number, height: number): Point {
    const t = (time - first) / (end - first);
    const depth = Math.max(0, Math.min(1, (value - 92) / 23));
    return [xStart + t * run + depth * depthWidth, 390 - (t - .5) * skew - depth * rise - height * lift];
  }
  function plane(z: number) {
    return asPath([project(first,92,z),project(end,92,z),project(end,115,z),project(first,115,z)], true);
  }
  function startDrag(event: PointerEvent<SVGSVGElement>) {
    if (!dragEnabled || drag.current || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, angle };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveDrag(event: PointerEvent<SVGSVGElement>) {
    const origin = drag.current;
    if (!origin || origin.id !== event.pointerId) return;
    setAngle({
      heading: clamp(Math.round(origin.angle.heading + (event.clientX - origin.x) / 3), angleBounds.heading),
      tilt: clamp(Math.round(origin.angle.tilt - (event.clientY - origin.y) / 3), angleBounds.tilt),
    });
  }
  function endDrag(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }
  const rollout = isIchimokuRolloutLocale(lang) ? lang : null;
  const label = (key: keyof typeof ichimokuDiagram.uk, pt: string, en: string) => rollout ? ichimokuDiagram[rollout][key] : lang === "pt" ? pt : en;
  const focus = selected ? byKey(selected) : null;
  const title = label("title", "Ichimoku em perspectiva 3D", "Ichimoku in 3D perspective");
  const cloudZ = offset("spanA", exploded);
  const activeCloud = !selected || selected === "spanA" || selected === "spanB";
  const current = project(last, 92, 0);
  const future = project(end, 92, cloudZ + (exploded ? 43 : 12));
  function curve(key: Layer) {
    const {shift} = byKey(key);
    return asPath(values[key].flatMap((value, i) => Number.isFinite(value) && i + shift >= first && i + shift <= end
      ? [project(i + shift, value, offset(key, exploded))]
      : []));
  }
  function cloud() {
    return spanA.slice(Math.max(51, first - 26), -1).map((_, j) => {
      const i = j + Math.max(51, first - 26);
      const x = i + 26;
      const a = spanA[i], b = spanB[i], nextA = spanA[i + 1], nextB = spanB[i + 1];
      if ((a - b) * (nextA - nextB) < 0) {
        const fraction = (a - b) / ((a - b) - (nextA - nextB));
        const intersection = project(x + fraction, a + fraction * (nextA - a), cloudZ);
        return <g key={x}>
          <path className={a >= b ? s.buy : s.sell} d={asPath([project(x,a,cloudZ),intersection,project(x,b,cloudZ)],true)} />
          <path className={nextA >= nextB ? s.buy : s.sell} d={asPath([intersection,project(x+1,nextA,cloudZ),project(x+1,nextB,cloudZ)],true)} />
        </g>;
      }
      return <path key={x} className={a >= b ? s.buy : s.sell} d={asPath([project(x,a,cloudZ),project(x+1,nextA,cloudZ),project(x+1,nextB,cloudZ),project(x,b,cloudZ)],true)} />;
    });
  }
  const marker = `${id}-arrow`;
  return <section className={s.section} aria-labelledby={`${id}-title`}>
    <div className={s.header}>
      <div><p className={s.kicker}>{label("kicker", "MODELO INTERATIVO", "INTERACTIVE MODEL")}</p><h2 id={`${id}-title`}>{title}</h2></div>
      <button type="button" className={s.toggle} aria-pressed={exploded} onClick={() => setExploded(v => !v)}>{exploded ? label("separated", "Separado em camadas", "Exploded view") : label("showLayers", "Mostrar camadas", "Show layers")}</button>
    </div>
    <p>{label("intro", "Selecione um componente para ver seu cálculo e o sentido do deslocamento no eixo do tempo.", "Select a component to see how it is calculated and which way it shifts on the time axis.")}</p>
    <div className={s.viewControls} role="group" aria-label={label("controls", "Controles da perspectiva", "Perspective controls")}>
      <label htmlFor={`${id}-heading`}><span>{label("heading", "Rotação lateral", "Side rotation")} <output htmlFor={`${id}-heading`}>{angle.heading}°</output></span>
        <input id={`${id}-heading`} type="range" min={angleBounds.heading[0]} max={angleBounds.heading[1]} value={angle.heading} aria-valuetext={`${angle.heading}°`} onChange={e => setAngle(a => ({...a, heading: Number(e.target.value)}))} />
      </label>
      <label htmlFor={`${id}-tilt`}><span>{label("tilt", "Inclinação", "Tilt")} <output htmlFor={`${id}-tilt`}>{angle.tilt}°</output></span>
        <input id={`${id}-tilt`} type="range" min={angleBounds.tilt[0]} max={angleBounds.tilt[1]} value={angle.tilt} aria-valuetext={`${angle.tilt}°`} onChange={e => setAngle(a => ({...a, tilt: Number(e.target.value)}))} />
      </label>
      <div className={s.viewButtons}>
        <button type="button" className={s.toggle} aria-pressed={dragEnabled} onClick={() => setDragEnabled(v => !v)}>{label("drag", "Girar ao arrastar", "Drag to rotate")}</button>
        <button type="button" className={s.toggle} onClick={() => setAngle(defaultAngle)}>{label("reset", "Restaurar ângulo", "Reset angle")}</button>
      </div>
    </div>
    {dragEnabled && <p className={s.dragHelp} role="status">{label("dragHelp", "Arraste na figura para girar e inclinar. Desative “Girar ao arrastar” para voltar a rolar sobre a figura.", "Drag on the diagram to rotate and tilt. Turn off Drag to rotate to restore scrolling over the diagram.")}</p>}
    <div className={s.layout}>
      <figure className={s.chart}>
        <svg className={`${s.diagram} ${dragEnabled ? s.dragSurface : ""}`} viewBox={exploded ? "0 0 415 449" : "0 271 415 178"} role="img" aria-labelledby={`${id}-svg-title ${id}-svg-desc`}
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
          <title id={`${id}-svg-title`}>{title}</title>
          <desc id={`${id}-svg-desc`}>{label("svgDescription", "Velas na base; Tenkan e Kijun no tempo atual, A e B avançados 26 períodos, Chikou recuado 26 períodos.", "Candles at the base; Tenkan and Kijun unshifted, A and B shifted 26 forward, Chikou shifted 26 back.")}</desc>
          <defs><marker id={marker} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 6,3 0,6Z" className={s.arrowHead} /></marker></defs>
          {(exploded ? [0,69,132,195,258] : [0]).map(z => <g key={z}>
            <path d={plane(z)} className={s.plane} />
            {[first + 10, last - 26, last, last + 13].map(i => <path key={i} className={s.grid} d={asPath([project(i,92,z),project(i,115,z)])} />)}
            {[98, 104, 110].map(v => <path key={v} className={s.grid} d={asPath([project(first,v,z),project(end,v,z)])} />)}
          </g>)}
          {exploded && <path className={s.now} d={asPath([current,project(last,92,258)])} />}
          {cloud()}
          {candles.slice(first).map((c,i) => {
            const x = i + first;
            return <g key={x} className={c.close >= c.open ? s.up : s.down}>
              <path d={asPath([project(x,c.low,0),project(x,c.high,0)])} className={s.wick} />
              <path d={asPath([project(x,c.open,0),project(x,c.close,0)])} className={s.body} />
            </g>;
          })}
          {layers.map(({key},i) => <g key={key} className={`${s[key]} ${selected && selected !== key ? s.dim : ""}`}>
            <path className={s.curve} d={curve(key)} />
            {exploded && <g transform={`translate(${key === "spanB" ? 49 : 24} ${project(first,92,byKey(key).z)[1] - 25})`} className={s.number}><circle r="9.5" /><text textAnchor="middle" dominantBaseline="central">{i + 1}</text></g>}
          </g>)}
          {selected && !activeCloud && <path className={s.cloudVeil} d={plane(cloudZ)} />}
          {(exploded || focus?.shift === 26) && <g className={focus?.shift === -26 ? s.dim : undefined}>
            <path d={asPath([project(last,92,cloudZ + (exploded ? 43 : 12)), future])} className={s.arrow} markerEnd={`url(#${marker})`} />
            <text x={future[0] - 48} y={future[1] - 8} className={s.annotation}>+26</text>
          </g>}
          {(exploded || focus?.shift === -26) && <g className={focus?.shift === 26 ? s.dim : undefined}>
            <path d={asPath([project(last,92,offset("chikou", exploded) + (exploded ? 42 : 28)), project(last-26,92,offset("chikou", exploded) + (exploded ? 42 : 28))])} className={s.arrow} markerEnd={`url(#${marker})`} />
            <text x={project(last-26,92,0)[0] + 14} y={project(last-26,92,offset("chikou", exploded) + (exploded ? 51 : 37))[1]} className={s.annotation}>−26</text>
          </g>}
          <path className={s.arrow} d={asPath([[43,418],[370,418]])} markerEnd={`url(#${marker})`} />
          <text x="43" y="438" className={s.annotation}>{label("past", "Passado", "Past")}</text>
          <text x={current[0] - 13} y="438" className={s.annotation}>{label("now", "Atual", "Now")}</text>
          <text x={Math.min(342,project(end,92,0)[0] - 15)} y="438" className={s.annotation}>{label("future", "À frente", "Forward")}</text>
        </svg>
        <figcaption>{label("caption", "Velas fictícias na base. Vermelho: nuvem de compra (A ≥ B). Azul: nuvem de venda (A < B). O deslocamento é gráfico, não previsão de preço.", "Fictional candles at the base. Red: bullish cloud (A ≥ B). Blue: bearish cloud (A < B). The shift is a plotting technique, not a price forecast.")}</figcaption>
      </figure>
      <div>
        <div className={s.legend} role="group" aria-label={label("highlight", "Realçar componente", "Highlight a component")}>
          {layers.map(({key,name,shift},i) => <button type="button" key={key} aria-pressed={selected === key} className={s[key]} onClick={() => setSelected(v => v === key ? null : key)}>
            <b>{i+1}</b><span>{name}</span><small>{shift === 0 ? (key === "tenkan" ? "9" : "26") : shift < 0 ? "−26" : "+26"}</small>
          </button>)}
        </div>
        <div className={s.explain} role="status">
          <strong>{focus?.name || (label("helpTitle", "Como ler este modelo", "How to read this model"))}</strong>
          <p>{focus ? (rollout ? ichimokuLayerText[rollout][layers.findIndex(x => x.key === focus.key)] : focus[lang === "pt" ? "pt" : "en"]) : (label("helpText", "As camadas foram separadas na vertical só para facilitar a leitura. Junte-as para ver como as séries se sobrepõem ao preço.", "Vertical spacing only separates the layers for clarity. Rejoin them to see how the series overlap the price."))}</p>
        </div>
      </div>
    </div>
  </section>;
}
