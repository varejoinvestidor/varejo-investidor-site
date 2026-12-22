"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { GlobePoint } from "../../components/atlas/GlobalCountryGlobe";
import { regionLabel } from "../regions";
import type { AnalyticsCountryRow } from "../types";
import { buildGeoDashboard } from "./geoDashboard";

const Globe = dynamic(() => import("../../components/atlas/GlobalCountryGlobe").then((module) => module.GlobalCountryGlobe), {
  ssr: false,
  loading: () => <p role="status" className="grid min-h-64 place-items-center rounded-xl border border-line/15 p-4 text-sm text-paper/70">Carregando globo…</p>,
});
const NO_MARKET_PINS: readonly GlobePoint[] = [];
const numbers = new Intl.NumberFormat("pt-BR");
const percent = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 2 });
const order = new Intl.Collator("pt-BR");
const inputClass = "min-h-[44px] w-full min-w-0 rounded-md border border-line/25 bg-ink px-3 py-2 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
const panelClass = "min-w-0 rounded-xl border border-line/15 p-4";
const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function ViAnalyticsGeoGlobe({ countries, totalViews, period, countryLimit, countryAvailable }: {
  countries: AnalyticsCountryRow[];
  totalViews: number | null;
  period: string;
  countryLimit: number;
  countryAvailable: boolean;
}) {
  const { places, mappedVisits, observedVisits, capReached, complete, catalogSize } = useMemo(
    () => buildGeoDashboard(countries, countryLimit, countryAvailable), [countries, countryLimit, countryAvailable],
  );
  const [selectedCode, setSelectedCode] = useState("");
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [activity, setActivity] = useState("");
  const [sort, setSort] = useState<"page_views" | "unique_sessions" | "clicks" | "name">("page_views");
  const [shown, setShown] = useState(12);
  const regions = [...new Set(places.map((place) => place.region))].sort((a, b) => order.compare(regionLabel(a), regionLabel(b)));
  const filtered = places.filter((place) =>
    (!region || region === place.region)
    && (!query || normalize(place.name + " " + place.code).includes(normalize(query)))
    && (activity !== "visited" || place.visited)
    && (activity !== "unvisited" || (complete && !place.visited))
    && (activity !== "clicks" || (!place.visited && (place.row?.clicks ?? 0) > 0)),
  ).sort((a, b) => {
    if (sort === "name") return order.compare(a.name, b.name);
    if (Boolean(a.row) !== Boolean(b.row)) return a.row ? -1 : 1;
    return (b.row?.[sort] ?? 0) - (a.row?.[sort] ?? 0) || order.compare(a.name, b.name);
  });
  const selected = filtered.find((place) => place.code === selectedCode) ?? filtered[0];
  const selectedRow = selected?.row;
  const share = selectedRow && totalViews != null && totalViews > 0 ? percent.format(selectedRow.page_views / totalViews) : "—";
  const mapCodes = filtered.flatMap((place) => place.globeCode ? [place.globeCode] : []);
  const highlightedCodes = filtered.flatMap((place) => place.globeCode && place.visited ? [place.globeCode] : []);
  const filterChange = (update: () => void) => { update(); setShown(12); };

  return (
    <section aria-labelledby="analytics-globe-heading" className={panelClass + " bg-paper/[0.02] sm:p-6"}>
      <h3 id="analytics-globe-heading" className="text-xl font-bold text-paper">De onde vêm os acessos</h3>
      <p className="mt-1 text-sm text-paper/70">{period} · Globo e ranking usam o mesmo recorte.</p>

      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <div className={panelClass}>
          <p className="text-sm text-paper/75">Cobertura do globo</p>
          <p className="text-2xl font-bold text-paper">{countryAvailable ? `${capReached ? "≥ " : ""}${mappedVisits} de ${catalogSize}` : "Indisponível"}</p>
          <p className="mt-1 text-sm text-paper/70">Países e territórios com visualizações entre os códigos mapeados no atlas Natural Earth 1:110m.</p>
        </div>
        <div className={panelClass}>
          <p className="text-sm text-paper/75">Fora do mapa, com visualizações</p>
          <p className="text-2xl font-bold text-paper">{countryAvailable ? `${capReached ? "≥ " : ""}${observedVisits - mappedVisits}` : "Indisponível"}</p>
          <p className="mt-1 text-sm text-paper/70">Ainda aparecem na lista se o relatório tiver um código geográfico reconhecido.</p>
        </div>
      </div>
      {capReached && <p className="mb-4 text-sm text-paper/75">A consulta atingiu o limite de {countryLimit} linhas. Os números são mínimos observados; ausência na lista não prova ausência de visitas.</p>}
      {!countryAvailable && <p className="mb-4 text-sm text-paper/75">Os dados por país estão indisponíveis neste período. O catálogo geográfico pode ser explorado sem métricas.</p>}
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="grid gap-1 text-sm font-semibold text-paper">Buscar país
          <input type="search" className={inputClass} placeholder="Nome ou código, ex.: BO" value={query} onChange={(e) => filterChange(() => setQuery(e.target.value))} />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-paper">Região
          <select className={inputClass} value={region} onChange={(e) => filterChange(() => setRegion(e.target.value))}>
            <option value="">Todas</option>
            {regions.map((value) => <option key={value} value={value}>{regionLabel(value)}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-paper">Atividade
          <select className={inputClass} value={activity} onChange={(e) => filterChange(() => setActivity(e.target.value))}>
            <option value="">Todos os países e territórios</option>
            <option value="visited">Com visualizações</option>
            {complete && <option value="unvisited">Sem visualizações registradas</option>}
            <option value="clicks">Cliques sem visualizações</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-paper">Ordenar por
          <select className={inputClass} value={sort} onChange={(e) => filterChange(() => setSort(e.target.value as typeof sort))}>
            <option value="page_views">Visualizações</option><option value="unique_sessions">Navegadores</option><option value="clicks">Cliques</option><option value="name">Nome</option>
          </select>
        </label>
      </div>
      <div className="my-5 grid min-w-0 items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <Globe country={selected?.globeCode ?? ""} availableCodes={mapCodes} highlightedCodes={highlightedCodes} onCountryChange={(code) => setSelectedCode(filtered.find((place) => place.globeCode === code)?.code ?? "")} points={NO_MARKET_PINS} variant="analytics" />
          <p className="mt-2 text-sm text-paper/70">O destaque mostra visualizações registradas, não o volume; o contorno mais forte indica a seleção.</p>
        </div>
        <div className={panelClass}>
          <label className="grid gap-1 text-sm font-semibold text-paper">Selecionar país
            <select className={inputClass} value={selected?.code ?? ""} onChange={(e) => setSelectedCode(e.target.value)}>
              {!selected && <option value="">Nenhum país neste filtro</option>}
              {filtered.map((place) => <option key={place.code} value={place.code}>{place.name} ({place.code})</option>)}
            </select>
          </label>
          <div className="mt-4" aria-live="polite" aria-atomic="true">
            {selected ? <>
              <h4 className="break-words text-xl font-bold text-paper">{selected.name} <span className="text-sm font-normal text-paper/70">{selected.code}</span></h4>
              <p className="mt-1 text-sm text-paper/70">{regionLabel(selected.region)} · {selected.visited ? "Com visualizações registradas" : selectedRow ? "Sem visualizações registradas" : complete ? "Sem registros no período" : "Sem dados suficientes"}</p>
              {!selected.globeCode && <p className="mt-1 text-sm text-paper/70">Sem geometria nesta escala do globo.</p>}
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <Metric label="Visualizações" value={selectedRow?.page_views} />
                <Metric label="Navegadores observados" value={selectedRow?.unique_sessions} />
                <Metric label="Cliques" value={selectedRow?.clicks} />
                <Metric label="Do total de visualizações do site" value={share} />
              </dl>
              <p className="mt-3 text-sm text-paper/70">Tempo médio ativo: sem dados; coleta desativada.</p>
            </> : <p className="text-sm text-paper/75">Nenhum país corresponde a estes filtros.</p>}
          </div>
        </div>
      </div>
      <h4 className="font-bold text-paper">Lista de países e territórios</h4>
      <p className="mt-1 mb-3 text-sm text-paper/75">{numbers.format(filtered.length)} no filtro · {numbers.format(Math.min(shown, filtered.length))} exibidos</p>
      <ul className="grid min-w-0 gap-2 sm:grid-cols-2">
        {filtered.slice(0, shown).map((place) => (
          <li key={place.code}>
            <button type="button" onClick={() => setSelectedCode(place.code)} aria-pressed={place.code === selected?.code} className="grid min-h-[48px] w-full min-w-0 gap-1 rounded-md border border-line/20 p-3 text-left text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold aria-pressed:border-gold">
              <span className="break-words font-semibold">{place.name} <span className="text-xs text-paper/70">{place.code}</span></span>
              <span className="text-sm text-paper/75">{place.row ? `${numbers.format(place.row.page_views)} visualizações · ${numbers.format(place.row.unique_sessions)} navegadores · ${numbers.format(place.row.clicks)} cliques` : complete ? "Sem registros no período" : "Sem dados suficientes"}</span>
            </button>
          </li>
        ))}
      </ul>
      {shown < filtered.length && <button type="button" className="mt-3 min-h-[44px] rounded-md border border-line/25 px-4 text-sm font-semibold text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" onClick={() => setShown(shown + 12)}>Mostrar mais países</button>}
      <p className="mt-5 text-sm text-paper/70">O país registrado pode ser inferido pelo fuso ou pelo idioma quando o CDN não fornece localização. A seleção usa o mesmo histórico de visualizações, navegadores e cliques; não inicia nova coleta. Navegadores são estimados por identificador local; não equivalem a sessões ou pessoas, nem podem ser somados entre países ou idiomas.</p>
    </section>
  );
}

function Metric({ label, value }: { label: string; value?: number | string }) {
  return <div className={panelClass}><dt className="text-paper/75">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums text-paper">{typeof value === "number" ? numbers.format(value) : value ?? "—"}</dd></div>;
}
