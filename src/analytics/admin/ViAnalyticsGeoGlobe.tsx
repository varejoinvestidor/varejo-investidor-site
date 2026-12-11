"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { GlobePoint } from "../../components/atlas/GlobalCountryGlobe";
import { globeCodeFromIso2 } from "../../components/atlas/globeCountryCodes";
import { countryDisplayName, regionLabel } from "../regions";
import type { AnalyticsCountryRow } from "../types";

const Globe = dynamic(
  () => import("../../components/atlas/GlobalCountryGlobe").then((module) => module.GlobalCountryGlobe),
  {
    ssr: false,
    loading: () => <p role="status" className="grid min-h-[16rem] place-items-center rounded-xl border border-line/15 p-4 text-sm text-paper/60">Carregando globo…</p>,
  },
);
const NO_MARKET_PINS: readonly GlobePoint[] = [];
const format = new Intl.NumberFormat("pt-BR");

export function ViAnalyticsGeoGlobe({ countries, totalViews, period }: {
  countries: AnalyticsCountryRow[];
  totalViews: number;
  period: string;
}) {
  const mapped = useMemo(() => countries.flatMap((row) => {
    const code = globeCodeFromIso2(row.country_code);
    return code && row.page_views > 0 ? [{ ...row, code }] : [];
  }), [countries]);
  const codes = useMemo(() => mapped.map(({ code }) => code), [mapped]);
  const [selectedCode, setSelectedCode] = useState("");
  const selected = mapped.find(({ code }) => code === selectedCode) ?? mapped[0];
  const name = selected ? countryDisplayName(selected.country_code) : "";
  const share = selected && totalViews > 0 ? selected.page_views / totalViews : null;

  return (
    <section aria-labelledby="analytics-globe-heading" className="min-w-0 rounded-xl border border-line/12 bg-paper/[0.02] p-4 sm:p-6">
      <h3 id="analytics-globe-heading" className="text-sm font-bold uppercase tracking-wider text-paper/70">Globo 3D de acessos</h3>
      {selected ? (
        <>
          <p className="mt-1 text-sm text-paper/60">
            {period} · Os destaques identificam os países do ranking disponíveis nesta escala. A cor não indica o volume de acessos.
          </p>
          <div className="mt-5 grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="grid min-w-0 gap-4 rounded-xl border border-line/15 p-4">
              <label className="grid min-w-0 gap-2 text-sm font-semibold text-paper">
                País no globo
                <select
                  className="min-h-[44px] w-full min-w-0 rounded-md border border-line/20 bg-ink px-3 py-2 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  value={selected.code}
                  onChange={(event) => setSelectedCode(event.target.value)}
                >
                  {mapped.map(({ code, country_code }) => (
                    <option key={code} value={code}>{countryDisplayName(country_code)}</option>
                  ))}
                </select>
              </label>
              <div aria-live="polite" aria-atomic="true">
                <p className="text-base font-semibold text-paper">{name}</p>
                <p className="mt-1 text-sm text-paper/60">{regionLabel(selected.region_id)}</p>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-paper/60">Visualizações</dt><dd className="font-semibold tabular-nums text-paper">{format.format(selected.page_views)}</dd></div>
                  <div><dt className="text-paper/60">Sessões</dt><dd className="font-semibold tabular-nums text-paper">{format.format(selected.unique_sessions)}</dd></div>
                  <div><dt className="text-paper/60">Cliques</dt><dd className="font-semibold tabular-nums text-paper">{format.format(selected.clicks)}</dd></div>
                  <div><dt className="text-paper/60">Do total</dt><dd className="font-semibold tabular-nums text-paper">{share === null ? "—" : share.toLocaleString("pt-BR", { style: "percent", maximumFractionDigits: 1 })}</dd></div>
                  <div className="col-span-2">
                    <dt className="text-paper/60">Tempo médio ativo</dt>
                    <dd className="font-semibold tabular-nums text-paper">Sem dados</dd>
                    <dd className="text-xs text-paper/60">Coleta desativada</dd>
                  </div>
                </dl>
              </div>
              <a className="w-fit text-sm font-semibold text-gold underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" href={`#analytics-country-${selected.country_code.toLowerCase()}`}>
                Ver país no ranking
              </a>
            </div>
            <div className="min-w-0">
              <Globe country={selected.code} availableCodes={codes} onCountryChange={setSelectedCode} points={NO_MARKET_PINS} variant="analytics" />
            </div>
          </div>
        </>
      ) : (
        <div className="mt-4 grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <p className="text-sm text-paper/60">Sem dados de países mapeáveis no período. Consulte a tabela abaixo.</p>
          <Globe country="" availableCodes={codes} onCountryChange={setSelectedCode} points={NO_MARKET_PINS} variant="analytics" />
        </div>
      )}
    </section>
  );
}
