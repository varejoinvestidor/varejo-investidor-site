"use client";

import { useId, useState, type CSSProperties } from "react";
import type { Locale } from "../../i18n";
import { getEtfScene, type EtfScene, type EtfSceneState } from "../../data/etfSceneCopy";
import styles from "./etfEditorialScene.module.css";

type DrawingProps = { kind: EtfScene["kind"]; state: EtfSceneState; selected: number; isEtf: boolean };

function Block({ x, y, h = 32, w = 46, depth = 13, highlighted = false }: {
  x: number; y: number; h?: number; w?: number; depth?: number; highlighted?: boolean;
}) {
  return (
    <g className={highlighted ? styles.highlightBlock : undefined}>
      <path className={styles.blockTop} d={`M${x} ${y-h} l${depth} ${-depth} h${w} l${-depth} ${depth} Z`} />
      <path className={styles.blockFront} d={`M${x} ${y-h} h${w} v${h} h${-w} Z`} />
      <path className={styles.blockSide} d={`M${x+w} ${y-h} l${depth} ${-depth} v${h} l${-depth} ${depth} Z`} />
    </g>
  );
}

function SceneDrawing({ kind, state, selected, isEtf }: DrawingProps) {
  const weights = state.items.map((item) => item.weight).filter((weight): weight is number => weight !== undefined);
  const count = Math.min(state.items.length, 4);
  let drawing;

  if (kind === "balance" && weights.length > 0) {
    const bounded = weights.slice(0, 3).map(w => Math.min(100, Math.max(0, w)));
    drawing = <>{bounded.map((v, i) => <Block key={i} x={122 + 71 * i} y={91} w={40} h={10 + v * .75} highlighted={i === 0} />)}</>;
  } else if (kind === "nav") {
    // Qualitative comparison, not a scaled price chart; exact values are below.
    const boxed = isEtf ? (selected === 0 ? 17 : selected === 2 ? -16 : 0) : (selected === 0 ? 12 : -9);
    drawing = <>
      <path className={styles.guide} d="M75 57H308 M75 88H308" />
      <Block x={112} y={92} h={36 + boxed} w={52} highlighted />
      <Block x={211} y={92} h={36} w={52} />
      <path className={styles.guideSolid} d="M164 80h45" />
    </>;
  } else if (kind === "flow" || kind === "checklist") {
    drawing = <>
      <path className={styles.guideSolid} d="M81 69H288l-12-8m12 8-12 8" />
      {Array.from({length: Math.min(count,3)}, (_, i) => <Block key={i} x={84 + i * 85} y={85} h={22 + i * 4} w={41} highlighted={i === selected % count} />)}
      {kind === "checklist" && <path className={styles.signal} d="M275 45l10 9 16-21" fill="none" />}
    </>;
  } else if (kind === "risk") {
    drawing = <>
      <path className={styles.guide} d="M74 85l222-1M87 62h196M100 39h170" />
      <path className={styles.signal} d={selected % 3 === 1 ? "M75 82l45-8 46-8 44-35 76-2" : selected % 3 === 2 ? "M75 55l48 18 42-30 53 23 68-18" : "M75 74l48-28 48 11 43-23 72 13"} fill="none" />
      <Block x={252} y={93} h={23 + selected * 7} w={26} highlighted />
    </>;
  } else if (kind === "metrics") {
    drawing = <>
      {[0,1,2].map(i => <g key={i} transform={`translate(${111 + i * 76} 65)`}>
        <circle r="25" className={styles.metricDisc} />
        <path className={styles.guideSolid} d="M-16 8a18 18 0 0 1 32 0" />
        <path className={styles.signal} d={i === selected % 3 ? "M0 5l11-18" : "M0 5l-8-13"} />
      </g>)}
    </>;
  } else if (kind === "families" || kind === "grid") {
    drawing = <>
      {[0,1,2,3,4,5].map(i => <Block key={i} x={115 + (i%3)*50 - Math.floor(i/3)*16} y={64 + Math.floor(i/3)*24} h={13 + ((i+selected)%3)*6} w={34} depth={11} highlighted={i%3===selected%3} />)}
    </>;
  } else if (kind === "cards") {
    drawing = <>
      <path className={styles.guideSolid} d="M79 89H294" />
      {Array.from({length: Math.min(count, 3)}, (_, i) => <Block key={i} x={100+i*69} y={89} h={29+((i+selected)%3)*12} w={35} highlighted={i===selected%count} />)}
    </>;
  } else {
    drawing = <>
      <Block x={101} y={97} h={18} w={158} depth={24} />
      {[0,1,2].map(i => <Block key={i} x={124+i*43} y={75} w={27} h={15+((i+selected)%3)*9} depth={12} highlighted={i===selected%3} />)}
    </>;
  }

  return (
    <svg viewBox="0 0 372 110" aria-hidden="true" focusable="false" className={styles.drawing}>
      <path d="M68 91h218l-26 11H42ZM104 25h181M88 47h211" className={styles.gridLine} />
      {drawing}
    </svg>
  );
}

export function EtfEditorialScene({ index, locale }: { index: number; locale: Locale }) {
  const scene = getEtfScene(index, locale);
  return scene ? <MarketEditorialScene scene={scene} index={index} locale={locale} slug="etfs" /> : null;
}

export type EditorialSceneCopy = { sceneLabel: string; choose: string; diagram: string };

export function MarketEditorialScene({ scene, index, locale, slug, copy }: { scene: EtfScene; index: number; locale: Locale; slug: string; copy?: EditorialSceneCopy }) {
  const [chosen, setChosen] = useState(0);
  const id = useId();
  if (scene.states.length === 0) return null;
  const selected = Math.min(chosen, scene.states.length - 1);
  const current = scene.states[selected];
  const isPt = locale === "pt";

  return (
    <figure className={styles.scene} aria-labelledby={`${id}-title`} data-market-editorial-scene={scene.kind} data-market-scene-slug={slug} data-etf-editorial-scene={slug === "etfs" ? scene.kind : undefined}>
      <div className={styles.heading}>
        <p className={styles.kicker}>{copy?.sceneLabel ?? (isPt ? "Cenário interativo" : "Interactive scene")} <span aria-hidden="true">/ {String(index + 1).padStart(2,"0")}</span></p>
        <h3 id={`${id}-title`}>{scene.title}</h3>
        <p>{scene.summary}</p>
      </div>
      <div className={styles.modes} role="group" aria-label={copy?.choose ?? (isPt ? "Escolher a situação" : "Choose a scenario")}>
        {scene.states.map((state, i) => (
          <button type="button" key={state.label} onClick={() => setChosen(i)} aria-pressed={i === selected} aria-controls={`${id}-result`}>
            {state.label}
          </button>
        ))}
      </div>
      <div className={styles.content} id={`${id}-result`} aria-live="polite" aria-atomic="true">
        <div className={styles.display}>
          <SceneDrawing kind={scene.kind} state={current} selected={selected} isEtf={slug === "etfs"} />
          <small className={styles.diagramCaption}>{copy?.diagram ?? (isPt ? "Esquema ilustrativo" : "Illustrative diagram")}</small>
          <p className={styles.headline}>{current.headline}</p>
        </div>
        <div className={styles.interpretation}>
          <dl className={styles.items}>
            {current.items.map((item, i) => (
              <div className={styles.item} key={`${item.label}-${i}`}>
                <dt><span className={styles.itemIndex} aria-hidden="true">{String(i + 1).padStart(2,"0")}</span>{item.label}</dt>
                <dd>{item.value}</dd>
                {item.weight !== undefined ? <span className={styles.bar} aria-hidden="true" style={{"--bar-value": `${Math.min(100,Math.max(0,item.weight))}%`} as CSSProperties} /> : null}
              </div>
            ))}
          </dl>
          <p className={styles.detail}>{current.detail}</p>
        </div>
      </div>
    </figure>
  );
}
