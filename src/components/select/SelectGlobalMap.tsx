"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { buildGlobeModel } from "./selectGlobeMath";
import { SELECT_GLOBE_VIEW, SELECT_MAP_HUB_LONLAT, flowsTouchingHub, type SelectMapHubId } from "./selectMapData";
import { getSelectRegionalCopy } from "../../data/copy/selectRegionalCopy";
import { wealthUkMsCopy } from "../../data/copy/wealthUkMsCopy";
import styles from "./SelectGlobalMap.module.css";

export type SelectGlobalMapCopy = {
  regions: {
    id?: SelectMapHubId;
    label: string;
    focus: string[];
    position?: string;
    labelPosition?: string;
  }[];
};

const HUB_IDS: SelectMapHubId[] = ["us", "uk", "eu", "jp", "sg", "latam"];
const INITIAL_ROTATION: [number, number, number] = [30, -18, 0];

function hubIdFromLabel(label: string): SelectMapHubId | null {
  const n = label.toLowerCase();
  if (n.includes("estados") || n.includes("united") || n.includes("states")) return "us";
  if (n.includes("reino") || n.includes("kingdom")) return "uk";
  if (n.includes("europa") || n.includes("europe")) return "eu";
  if (n.includes("jap")) return "jp";
  if (n.includes("singapur") || n.includes("singapore")) return "sg";
  if (n.includes("latina") || n.includes("latin")) return "latam";
  return null;
}

function placeHubPins(hubs: ReturnType<typeof buildGlobeModel>["hubs"], activeHub: SelectMapHubId | null) {
  const positions: Array<(typeof hubs)[number] & { pinX: number; pinY: number }> = [];
  const visible = hubs.filter((hub) => hub.visible);
  visible.sort((a, b) => Number(b.id === activeHub) - Number(a.id === activeHub));

  for (const hub of visible) {
    let pinX = hub.x;
    let pinY = hub.y;
    const clear = (x: number, y: number) => positions.every((p) => Math.hypot(p.pinX - x, p.pinY - y) >= 29);
    if (!clear(pinX, pinY)) {
      const offsets = [[0, -32], [0, 32], [32, 0], [-32, 0], [30, -30], [-30, 30]];
      const offset = offsets.find(([dx, dy]) => {
        const x = hub.x + dx;
        const y = hub.y + dy;
        return x > 20 && x < SELECT_GLOBE_VIEW.width - 20 && y > 20 && y < SELECT_GLOBE_VIEW.height - 20 && clear(x, y);
      });
      if (offset) [pinX, pinY] = [hub.x + offset[0], hub.y + offset[1]];
    }
    positions.push({ ...hub, pinX, pinY });
  }

  return positions;
}

export function SelectGlobalMap({ copy, locale = "pt" }: { copy: SelectGlobalMapCopy; locale?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [activeHub, setActiveHub] = useState<SelectMapHubId | null>(null);
  const [rotation, setRotation] = useState(INITIAL_ROTATION);
  const dragRef = useRef<{ x: number; y: number; pointer: number; moved: boolean } | null>(null);
  const frame = useRef(0);
  const pending = useRef({ dx: 0, dy: 0 });

  const regions = useMemo(
    () => copy.regions.map((region) => ({ ...region, hubId: region.id ?? hubIdFromLabel(region.label) })),
    [copy.regions],
  );
  const model = useMemo(() => buildGlobeModel(rotation), [rotation]);
  const pins = useMemo(() => placeHubPins(model.hubs, activeHub), [model.hubs, activeHub]);
  const activeFlows = useMemo(() => activeHub ? new Set(flowsTouchingHub(activeHub)) : null, [activeHub]);
  const hints = getSelectRegionalCopy(locale)?.aux.map ?? (locale === "uk" || locale === "ms" ? wealthUkMsCopy.aux[locale].map : locale === "es"
    ? { label: "Globo interactivo de exposición global", guide: "Arrastra para girar · Elige una región para centrarla", regions: "Regiones del globo", reset: "Restablecer vista" }
    : locale === "pt"
      ? { label: "Globo interativo de exposição global", guide: "Arraste para girar · Selecione uma região para centralizar", regions: "Regiões do globo", reset: "Restaurar vista" }
      : { label: "Interactive global exposure globe", guide: "Drag to rotate · Select a region to center it", regions: "Globe regions", reset: "Reset view" });

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onPointerDown = useCallback((event: PointerEvent<SVGSVGElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragRef.current = { x: event.clientX, y: event.clientY, pointer: event.pointerId, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }, []);

  const onPointerMove = useCallback((event: PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointer) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    if (!drag.moved) setActiveHub(null);
    drag.moved = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    pending.current.dx += dx;
    pending.current.dy += dy;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const { dx: frameX, dy: frameY } = pending.current;
      pending.current = { dx: 0, dy: 0 };
      setRotation(([lambda, phi, gamma]) => [
        (lambda + frameX * 0.35) % 360,
        Math.max(-70, Math.min(70, phi - frameY * 0.25)),
        gamma,
      ]);
    });
  }, []);

  const endDrag = useCallback((event: PointerEvent<SVGSVGElement>) => {
    if (dragRef.current?.pointer === event.pointerId) dragRef.current = null;
  }, []);

  function selectRegion(hubId: SelectMapHubId | null) {
    cancelAnimationFrame(frame.current);
    pending.current = { dx: 0, dy: 0 };
    frame.current = 0;
    setActiveHub(hubId);
    if (hubId) {
      const [longitude, latitude] = SELECT_MAP_HUB_LONLAT[hubId];
      setRotation([-longitude, -latitude, 0]);
    } else {
      setRotation(INITIAL_ROTATION);
    }
  }

  return (
    <figure className={styles.globe} aria-label={hints.label}>
      <svg
        viewBox={`0 0 ${SELECT_GLOBE_VIEW.width} ${SELECT_GLOBE_VIEW.height}`}
        className={styles.svg}
        role="img"
        aria-label={hints.label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <defs>
          <radialGradient id={`${id}-ocean`} cx="35%" cy="27%" r="74%">
            <stop stopColor="var(--ocean-lit)" />
            <stop offset="0.65" stopColor="var(--ocean-mid)" />
            <stop offset="1" stopColor="var(--ocean-edge)" />
          </radialGradient>
          <radialGradient id={`${id}-land`} cx="230" cy="186" r="474" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--land-lit)" />
            <stop offset="0.65" stopColor="var(--land-mid)" />
            <stop offset="1" stopColor="var(--land-edge)" />
          </radialGradient>
          <clipPath id={`${id}-surface`}>{model.sphere && <path d={model.sphere} />}</clipPath>
        </defs>
        <circle cx="320" cy="320" r="300" fill="none" stroke="var(--globe-orbit)" strokeDasharray="1 6" />
        <circle cx="320" cy="320" r="308" fill="none" stroke="var(--globe-orbit)" opacity=".58" />
        {model.sphere && <path d={model.sphere} fill={`url(#${id}-ocean)`} />}
        <g clipPath={`url(#${id}-surface)`}>
          {model.graticule && <path d={model.graticule} className={styles.graticule} />}
          <g fill={`url(#${id}-land)`}>
            {model.landPaths.map((land) => <path key={land.id} d={land.d} className={styles.country} />)}
          </g>
          {model.flows.map((flow) => flow.visible && flow.d ? (
            <path
              key={flow.id}
              className={styles.route}
              d={flow.d}
              opacity={activeFlows && !activeFlows.has(flow.id) ? 0.26 : 0.9}
            />
          ) : null)}
        </g>
        {model.sphere && <path d={model.sphere} className={styles.rim} />}
        {pins.map((hub) => {
          const current = hub.id === activeHub;
          return (
            <g key={hub.id} className={styles.pin} data-active={current} transform={`translate(${hub.pinX},${hub.pinY})`}>
              {hub.pinX !== hub.x || hub.pinY !== hub.y ? <line x2={hub.x - hub.pinX} y2={hub.y - hub.pinY} className={styles.pinLeader} /> : null}
              <circle r="15" className={styles.pinHalo} />
              <circle r="10.5" className={styles.pinDisk} />
              <text y=".5" textAnchor="middle" dominantBaseline="central">{HUB_IDS.indexOf(hub.id) + 1}</text>
            </g>
          );
        })}
      </svg>

      <figcaption className={styles.caption}>
        <span>{hints.guide}</span>
        <button type="button" className={styles.reset} onClick={() => selectRegion(null)}>{hints.reset}</button>
      </figcaption>
      <ul className={styles.regions} aria-label={hints.regions}>
        {regions.map((region) => {
          const hubId = region.hubId;
          if (!hubId) return null;
          return (
            <li key={hubId}>
              <button
                className={styles.region}
                type="button"
                aria-pressed={hubId === activeHub}
                onClick={() => selectRegion(hubId)}
              >
                <span className={styles.regionNumber} aria-hidden="true">{HUB_IDS.indexOf(hubId) + 1}</span>
                <span className={styles.regionText}>
                  <strong>{region.label}</strong>
                  <span>{region.focus.join(" · ")}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={styles.credit}>Natural Earth 110m</p>
    </figure>
  );
}
