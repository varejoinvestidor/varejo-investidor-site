"use client";

import { geoCentroid, geoGraticule, geoDistance, geoOrthographic, geoPath } from "d3-geo";
import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import atlas from "world-atlas/countries-110m.json";
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { globeCodeByNumeric } from "./globeCountryCodes";
import styles from "./GlobalCountryGlobe.module.css";

const SIZE = 600;
const CENTER = SIZE / 2;
const RADIUS = 264;
const FIRST_ROTATION: Rotation = [32, -15, 0];

type Rotation = [number, number, number];
type LonLat = [number, number];
const topology = atlas as unknown as Topology;
const countries = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, GeoJsonProperties>;
const byCode = new Map(countries.features.flatMap((shape) => {
  const code = globeCodeByNumeric.get(String(shape.id ?? ""));
  return code ? [[code, shape] as const] : [];
}));
const graticule = geoGraticule().step([20, 20])();

export type GlobePoint = { code: string; name: [string, string]; center: LonLat };

const focusMarkets = [
  { code: "BRA", name: ["Brasil", "Brazil"], center: [-53, -13] },
  { code: "USA", name: ["Estados Unidos", "United States"], center: [-99, 38] },
  { code: "CHN", name: ["China", "China"], center: [104, 34] },
  { code: "RUS", name: ["Rússia", "Russia"], center: [95, 63] },
  { code: "IND", name: ["Índia", "India"], center: [79, 22] },
  { code: "DEU", name: ["Alemanha", "Germany"], center: [10.5, 51] },
  { code: "JPN", name: ["Japão", "Japan"], center: [138, 37] },
  { code: "ZAF", name: ["África do Sul", "South Africa"], center: [25, -29] },
] satisfies GlobePoint[];

function centerFor(country: string, points: readonly GlobePoint[]): LonLat | undefined {
  const known = points.find(({ code }) => code === country);
  const geometry = byCode.get(country);
  if (known) return known.center;
  if (!geometry) return undefined;
  const result = geoCentroid(geometry);
  return result.every(Number.isFinite) ? result : undefined;
}

function rotationFor(country: string, points: readonly GlobePoint[]): Rotation {
  const center = centerFor(country, points);
  return center ? [-center[0], -center[1], 0] : FIRST_ROTATION;
}

function rotationFromDrag([longitude, latitude, roll]: Rotation, dx: number, dy: number, scale: number): Rotation {
  return [(longitude + dx * scale) % 360, Math.max(-82, Math.min(82, latitude - dy * scale)), roll];
}

export function GlobalCountryGlobe({
  country,
  onCountryChange,
  availableCodes,
  highlightedCodes,
  lang = "pt",
  countryNames,
  localizedLabels,
  points = focusMarkets,
  variant = "market",
}: {
  country: string;
  onCountryChange: (country: string) => void;
  availableCodes: string[];
  highlightedCodes?: readonly string[];
  lang?: "pt" | "en" | "uk" | "ms";
  countryNames?: Readonly<Record<string, string>>;
  localizedLabels?: Readonly<Record<
    "visual" | "dragWithCountries" | "dragWithoutCountries" | "markets" | "restore" | "go" |
    "pause" | "rotateLabel" | "zoomIn" | "zoomOut" | "zoomReset" | "zoomLabel" | "unavailable", string
  >>;
  points?: readonly GlobePoint[];
  variant?: "market" | "analytics";
}) {
  const id = useId().replace(/[^\w-]/g, "");
  const chosen = country.toUpperCase();
  const supported = useMemo(() => new Set(availableCodes.map((code) => code.toUpperCase())), [availableCodes]);
  const highlighted = useMemo(() => new Set(highlightedCodes ?? availableCodes), [highlightedCodes, availableCodes]);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<Rotation>(() => rotationFor(chosen, points));
  const [rotating, setRotating] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [manuallyRotated, setManuallyRotated] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const delta = useRef({ x: 0, y: 0 });
  const gesture = useRef<{ pointer: number; x: number; y: number; moved: boolean; code: string | null }>();
  const selectedCenter = useMemo(() => centerFor(chosen, points), [chosen, points]);

  const text = localizedLabels ? { ...localizedLabels, guide: supported.size ? localizedLabels.dragWithCountries : localizedLabels.dragWithoutCountries } : lang === "uk" ? {
    visual: "Інтерактивний географічний глобус",
    guide: supported.size ? "Перетягніть глобус або оберіть точку." : "Перетягніть глобус, щоб його дослідити.",
    markets: "Позначені ринки", restore: "Центрувати точку", go: "Обертати", pause: "Призупинити",
    rotateLabel: "Автоматичне обертання", zoomIn: "Наблизити", zoomOut: "Віддалити", zoomReset: "Скинути масштаб", zoomLabel: "Масштаб глобуса",
    unavailable: "На цьому масштабі обрана точка недоступна.",
  } : lang === "ms" ? {
    visual: "Glob geografi interaktif",
    guide: supported.size ? "Seret glob atau pilih lokasi." : "Seret glob untuk meneroka.",
    markets: "Pasaran pilihan", restore: "Pusatkan lokasi", go: "Putar", pause: "Jeda",
    rotateLabel: "Putaran automatik", zoomIn: "Zum masuk", zoomOut: "Zum keluar", zoomReset: "Tetapkan semula zum", zoomLabel: "Zum glob",
    unavailable: "Lokasi dipilih tidak tersedia pada skala peta ini.",
  } : lang === "pt" ? {
    visual: "Globo geográfico interativo",
    guide: supported.size ? "Arraste o globo ou selecione um país." : "Arraste o globo para explorar.",
    markets: "Mercados em destaque",
    restore: "Centralizar país",
    go: "Girar",
    pause: "Pausar",
    rotateLabel: "Rotação automática",
    zoomIn: "Aproximar globo", zoomOut: "Afastar globo", zoomReset: "Redefinir zoom", zoomLabel: "Zoom do globo",
    unavailable: "A geografia selecionada não está disponível nesta escala do mapa.",
  } : {
    visual: "Interactive geographic globe",
    guide: supported.size ? "Drag the globe or select a country." : "Drag the globe to explore.",
    markets: "Featured markets",
    restore: "Center country",
    go: "Rotate",
    pause: "Pause",
    rotateLabel: "Automatic rotation",
    zoomIn: "Zoom in", zoomOut: "Zoom out", zoomReset: "Reset zoom", zoomLabel: "Globe zoom",
    unavailable: "The selected geography is not available at this map scale.",
  };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!stage.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .15 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
    frame.current = null;
    delta.current = { x: 0, y: 0 };
    setRotation(rotationFor(chosen, points));
    setRotating(false);
    setManuallyRotated(false);
  }, [chosen, points]);

  useEffect(() => () => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
  }, []);

  useEffect(() => {
    if (!rotating || !inView || dragging || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setRotation(([lng, lat, roll]) => [(lng + .52) % 360, lat, roll]);
    }, 65);
    return () => window.clearInterval(timer);
  }, [dragging, inView, reducedMotion, rotating]);

  const model = useMemo(() => {
    const projection = geoOrthographic().scale(RADIUS).translate([CENTER, CENTER]).rotate(rotation).clipAngle(90).precision(1);
    const path = geoPath(projection);
    const center: LonLat = [-rotation[0], -rotation[1]];
    const visiblePin = (position: LonLat) => geoDistance(position, center) < Math.PI / 2 - .035;
    const selection = selectedCenter && visiblePin(selectedCenter) ? projection(selectedCenter) : null;
    return {
      sphere: path({ type: "Sphere" }) ?? "",
      grid: path(graticule) ?? "",
      countries: countries.features.flatMap((shape, index) => {
        const d = path(shape);
        return d ? [{ d, key: `${shape.id ?? "unassigned"}-${index}`, code: globeCodeByNumeric.get(String(shape.id ?? "")) }] : [];
      }),
      selection,
      markers: points.flatMap((market) => {
        const point = visiblePin(market.center) && projection(market.center);
        if (!point || !supported.has(market.code) || market.code === chosen) return [];
        return [{ code: market.code, name: (countryNames?.[market.code] ?? market.name[lang === "pt" ? 0 : 1]), point }];
      }),
    };
  }, [chosen, countryNames, lang, points, rotation, selectedCenter, supported]);

  const select = (code: string) => {
    if (!supported.has(code)) return;
    if (code === chosen) {
      setRotating(false);
      setManuallyRotated(false);
      setRotation(rotationFor(chosen, points));
    } else {
      onCountryChange(code);
    }
  };

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const target = (event.target as Element).closest("[data-globe-target]");
    gesture.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false, code: target?.getAttribute("data-globe-target") ?? null };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      setRotating(false);
      setDragging(true);
      setManuallyRotated(true);
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    delta.current.x += dx;
    delta.current.y += dy;
    if (frame.current !== null) return;
    const scale = Math.min(.62, 212 / Math.max(1, event.currentTarget.clientWidth)) / zoom;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const { x, y } = delta.current;
      delta.current = { x: 0, y: 0 };
      setRotation((value) => rotationFromDrag(value, x, y, scale));
    });
  }

  function endGesture(event: PointerEvent<SVGSVGElement>, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    gesture.current = undefined;
    setDragging(false);
    if (!cancelled && !drag.moved && drag.code) select(drag.code);
  }

  const viewportSize = SIZE / zoom;
  const viewportStart = (SIZE - viewportSize) / 2;
  const changeZoom = (next: number) => {
    setRotating(false);
    setZoom(Math.max(1, Math.min(3, next)));
  };

  return (
    <figure className={styles.globe} data-globe-variant={variant} data-global-country-globe>
      <div className={styles.controls}>
        <span>{text.guide}</span>
        <div>
          <button
            type="button"
            onClick={() => { setRotating(false); setManuallyRotated(false); setRotation(rotationFor(chosen, points)); }}
            disabled={!manuallyRotated && !rotating}
          >{text.restore}</button>
          {!reducedMotion && <button type="button" aria-label={text.rotateLabel} aria-pressed={rotating}
            onClick={() => { setRotating((value) => !value); setManuallyRotated(true); }}
          >{rotating ? text.pause : text.go}</button>}
        </div>
      </div>
      {variant === "analytics" && <div className={styles.zoomControls} role="group" aria-label={text.zoomLabel}>
        <button type="button" aria-label={text.zoomOut} onClick={() => changeZoom(zoom - .25)} disabled={zoom <= 1}>−</button>
        <output aria-live="polite" aria-label={text.zoomLabel}>{Math.round(zoom * 100)}%</output>
        <button type="button" aria-label={text.zoomIn} onClick={() => changeZoom(zoom + .25)} disabled={zoom >= 3}>+</button>
        <button type="button" onClick={() => changeZoom(1)} disabled={zoom === 1}>{text.zoomReset}</button>
      </div>}
      <div className={styles.stage} ref={stage}>
        <svg
          viewBox={`${viewportStart} ${viewportStart} ${viewportSize} ${viewportSize}`}
          data-globe-zoom={zoom}
          role="img"
          aria-label={text.visual}
          className={styles.svg}
          data-globe-dragging={dragging}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => endGesture(event)}
          onPointerCancel={(event) => endGesture(event, true)}
          onLostPointerCapture={(event) => endGesture(event, true)}
        >
          <defs>
            <radialGradient id={`${id}-water`} cx="34%" cy="27%" r="79%">
              <stop stopColor="var(--globe-water-lit)" />
              <stop offset=".63" stopColor="var(--globe-water-mid)" />
              <stop offset="1" stopColor="var(--globe-water-edge)" />
            </radialGradient>
            <radialGradient id={`${id}-land`} cx="207" cy="159" r="450" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--globe-land-lit)" />
              <stop offset="1" stopColor="var(--globe-land-edge)" />
            </radialGradient>
            <clipPath id={`${id}-clip`}><path d={model.sphere} /></clipPath>
          </defs>
          <circle cx={CENTER} cy={CENTER} r="278" className={styles.atmosphere} />
          <circle cx={CENTER} cy={CENTER} r="286" className={styles.outerAtmosphere} />
          <path d={model.sphere} fill={`url(#${id}-water)`} />
          <g clipPath={`url(#${id}-clip)`}>
            <path d={model.grid} className={styles.graticule} />
            <g fill={`url(#${id}-land)`}>
              {model.countries.map((shape) => (
                <path
                  key={shape.key}
                  className={styles.country}
                  d={shape.d}
                  data-globe-target={shape.code && supported.has(shape.code) ? shape.code : undefined}
                  data-globe-highlighted={shape.code && highlighted.has(shape.code) ? "" : undefined}
                  data-globe-selected={shape.code === chosen ? chosen : undefined}
                />
              ))}
            </g>
          </g>
          <path d={model.sphere} className={styles.rim} />
          {model.markers.map(({ code, name, point }) => (
            <g data-globe-target={code} className={styles.marker} key={code} transform={`translate(${point[0]},${point[1]})`}>
              <title>{name}</title>
              <circle className={styles.markerHalo} r="16" />
              <circle className={styles.markerCore} r="5" />
            </g>
          ))}
          {model.selection && (
            <g className={styles.selection} transform={`translate(${model.selection[0]},${model.selection[1]})`}>
              <circle className={styles.selectedHalo} r="19" />
              <circle className={styles.selectedCore} r="7" />
            </g>
          )}
        </svg>
      </div>
      <figcaption className={styles.legend}>
        {chosen && !selectedCenter && <p>{text.unavailable}</p>}
        {points.length > 0 && <ul aria-label={text.markets}>
          {points.filter((market) => supported.has(market.code)).map((market) => (
            <li key={market.code}>
              <button type="button" aria-pressed={chosen === market.code} onClick={() => select(market.code)}>
                {(countryNames?.[market.code] ?? market.name[lang === "pt" ? 0 : 1])}
              </button>
            </li>
          ))}
        </ul>}
        <small>Natural Earth · 1:110m</small>
      </figcaption>
    </figure>
  );
}
