"use client";

import { useState } from "react";
import {
  CHART_NODE, INLINE_BANNER_NODE, EXAMPLE_LIQUIDITY_CHART, MAX_CHART_ROWS, parseChartValue,
  validateChart, validateInlineBanner, type ChartData, type InlineBannerData,
} from "../blocks/editorialBlocks";

type Props = {
  kind: typeof CHART_NODE | typeof INLINE_BANNER_NODE;
  initial?: ChartData | InlineBannerData | null;
  onSave: (record: ChartData | InlineBannerData) => void;
  onCancel: () => void;
};
const control = "block w-full min-w-0 rounded-md border border-line/30 bg-ink px-2 py-2 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
const secondary = "min-h-[40px] rounded-md border border-line/25 px-3 py-1.5 text-sm font-semibold text-paper disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

export function EditorialBlockForm({ kind, initial, onSave, onCancel }: Props) {
  const chart = initial && "points" in initial ? initial : null;
  const banner = initial && "image" in initial ? initial : null;
  const [title, setTitle] = useState(chart?.title ?? "");
  const [unit, setUnit] = useState(chart?.unit ?? "");
  const [points, setPoints] = useState((chart?.points ?? [{label:"",value:0},{label:"",value:0}]).map(p => ({ label: p.label, value: chart ? String(p.value).replace(".", ",") : "" })));
  const [image, setImage] = useState(banner?.image ?? "");
  const [alt, setAlt] = useState(banner?.alt ?? "");
  const [href, setHref] = useState(banner?.href ?? "");
  const [error, setError] = useState("");
  const updatePoint = (index: number, key: "label" | "value", value: string) => setPoints(previous => previous.map((point, i) => i === index ? { ...point, [key]: value } : point));

  function submit() {
    const result = kind === CHART_NODE
      ? validateChart({ title, unit, points: points.map(p => ({ label: p.label, value: parseChartValue(p.value) })) })
      : validateInlineBanner({ image, alt, href });
    if (!result) {
      setError(kind === CHART_NODE
        ? "Informe título, categoria e valor em cada linha. Use números em formato simples, por exemplo −20 ou 12,5; não use separador de milhar."
        : "Informe um texto alternativo e uma URL HTTPS ou caminho do site. Se quiser um link, use o mesmo formato.");
      return;
    }
    onSave(result);
  }

  return (
    <fieldset className="min-w-0 space-y-3 rounded-lg border border-line/25 bg-ink p-3 text-paper" contentEditable={false}>
      <legend className="px-2 text-sm font-semibold">{kind === CHART_NODE ? "Gráfico 3D de colunas" : "Banner no corpo do artigo"}</legend>
      {kind === CHART_NODE ? (
        <>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <label className="text-xs">Título<input autoFocus className={control} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} /></label>
            <label className="text-xs">Unidade (opcional)<input className={control} maxLength={32} value={unit} placeholder="R$ mil" onChange={e=>setUnit(e.target.value)} /></label>
          </div>
          {points.map((point,index) => (
            <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,.7fr)_auto] items-end gap-2">
              <label className="text-xs">Categoria {index+1}<input className={control} maxLength={36} value={point.label} onChange={e=>updatePoint(index,"label",e.target.value)} /></label>
              <label className="text-xs">Valor {index+1}<input className={control} maxLength={24} value={point.value} onChange={e=>updatePoint(index,"value",e.target.value)} /></label>
              <button type="button" className={secondary} disabled={points.length <= 2} aria-label={`Remover linha ${index+1}`} onClick={()=>setPoints(rows=>rows.filter((_,i)=>i!==index))}>×</button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} disabled={points.length>=MAX_CHART_ROWS} onClick={()=>setPoints(rows=>[...rows,{label:"",value:""}])}>Adicionar linha</button>
            {!initial && <button type="button" className={secondary} onClick={()=>{
              setTitle(EXAMPLE_LIQUIDITY_CHART.title);setUnit(EXAMPLE_LIQUIDITY_CHART.unit);setPoints(EXAMPLE_LIQUIDITY_CHART.points.map(p=>({label:p.label,value:String(p.value)})));
            }}>Preencher exemplo</button>}
          </div>
        </>
      ) : (
        <>
          <label className="block text-xs">URL da imagem<input autoFocus className={control} type="text" inputMode="url" maxLength={1600} value={image} placeholder="https://… ou /banners/…" onChange={e=>setImage(e.target.value)} /></label>
          <label className="block text-xs">Texto alternativo<input className={control} maxLength={170} value={alt} onChange={e=>setAlt(e.target.value)} /></label>
          <label className="block text-xs">Link ao clicar (opcional)<input className={control} type="text" inputMode="url" maxLength={1600} value={href} onChange={e=>setHref(e.target.value)} /></label>
        </>
      )}
      {error && <p role="alert" className="text-sm text-paper">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondary + " bg-gold/10 text-gold"} onClick={submit}>{initial ? "Salvar bloco" : "Inserir no cursor"}</button>
        <button type="button" className={secondary} onClick={onCancel}>Cancelar</button>
      </div>
    </fieldset>
  );
}

// Explicit supported kinds ensure toolbar string and persisted node validators stay in sync.
export const EDITORIAL_BLOCKS = [CHART_NODE, INLINE_BANNER_NODE] as const;
