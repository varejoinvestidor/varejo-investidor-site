"use client";

import { useContext, useState } from "react";
import {
  CHART_NODE, INLINE_BANNER_NODE, EXAMPLE_LIQUIDITY_CHART, MAX_CHART_ROWS, parseChartValue,
  INLINE_BANNER_PRESETS, validateChart, validateInlineBanner, type ChartData, type InlineBannerData, type InlineBannerPreset,
} from "../blocks/editorialBlocks";
import { InlineArticleBanner } from "../blocks/InlineArticleBanner";
import { INLINE_BANNER_NAMES, inlineBannerPresetInfo } from "../data/inlineBannerPresets";
import { InlineBannerEditorContext } from "./InlineBannerEditorContext";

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
  const { language, existing } = useContext(InlineBannerEditorContext);
  const [preset, setPreset] = useState<InlineBannerPreset | undefined>(banner?.preset);
  const [scale, setScale] = useState<75 | 100>(banner?.scale ?? 100);
  const presetInfo = preset ? inlineBannerPresetInfo(preset, language) : null;
  const [imageFailed, setImageFailed] = useState(false);
  const [alt, setAlt] = useState(banner?.alt ?? "");
  const [href, setHref] = useState(banner?.href ?? "");
  const [error, setError] = useState("");
  const bannerInput = { image: presetInfo?.image ?? image, alt, href: presetInfo?.href ?? href, ...(preset ? { preset } : {}), scale };
  const validBanner = kind === INLINE_BANNER_NODE ? validateInlineBanner(bannerInput) : null;

  function choosePreset(next: InlineBannerPreset) {
    const info = inlineBannerPresetInfo(next, language);
    setPreset(next); setImage(info.image); setHref(info.href); setAlt(info.alt); setImageFailed(false); setError("");
  }
  const updatePoint = (index: number, key: "label" | "value", value: string) => setPoints(previous => previous.map((point, i) => i === index ? { ...point, [key]: value } : point));

  function submit() {
    const result = kind === CHART_NODE
      ? validateChart({ title, unit, points: points.map(p => ({ label: p.label, value: parseChartValue(p.value) })) })
      : validBanner;
    if (kind === INLINE_BANNER_NODE && preset && preset !== banner?.preset && existing.has(preset)) {
      setError("Esse modelo já está no artigo. Edite ou remova o existente primeiro.");
      return;
    }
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
          <p className="text-xs text-paper/70">Escolha um modelo ou informe sua própria imagem. Nada é inserido até confirmar.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Modelos oficiais de banner">
            {INLINE_BANNER_PRESETS.map((candidate) => {
              const info = inlineBannerPresetInfo(candidate, language);
              const taken = candidate !== banner?.preset && existing.has(candidate);
              return (
                <button key={candidate} title={taken ? "Já presente no artigo" : undefined} type="button" className={secondary + " min-w-0 !px-1" + (preset === candidate ? " border-gold bg-gold/10" : "")} aria-pressed={preset === candidate} disabled={taken} onClick={() => choosePreset(candidate)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={info.image} alt="" width={1080} height={720} loading="lazy" className="!m-0 mx-auto block h-10 w-full object-contain" />
                  <span className="block [overflow-wrap:anywhere]">{INLINE_BANNER_NAMES[candidate]}{taken ? " · já usado" : ""}</span>
                </button>
              );
            })}
          </div>
          {presetInfo ? (
            <div className="space-y-1 text-xs">
              <p><strong>Destino no idioma do artigo ({language}):</strong> <span className="break-all">{presetInfo.href}</span></p>
              {presetInfo.channelDestination ? <p>Sem canal próprio neste idioma: o link abre o canal em inglês.</p> : null}
              <button type="button" className={secondary} onClick={() => {
                setImage(presetInfo.image); setHref(presetInfo.href); setPreset(undefined); setError("");
              }}>Tornar personalizado</button>
            </div>
          ) : (
            <label className="block text-xs">URL da imagem<input className={control} type="text" inputMode="url" maxLength={1600} value={image} placeholder="https://… ou /banners/…" onChange={e=>{setImage(e.target.value);setImageFailed(false);}} /></label>
          )}
          <label className="block text-xs">Texto alternativo<input className={control} maxLength={170} value={alt} placeholder="Descreva a imagem e seu objetivo" onChange={e=>setAlt(e.target.value)} /></label>
          {!presetInfo && <label className="block text-xs">Link ao clicar (opcional)<input className={control} type="text" inputMode="url" maxLength={1600} value={href} onChange={e=>setHref(e.target.value)} /></label>}
          <label className="block text-xs">Largura no computador<select className={control} value={scale} onChange={e=>setScale(e.target.value === "75" ? 75 : 100)}><option value={100}>Largura completa</option><option value={75}>75%, centralizado</option></select></label>
          <p className="text-xs text-paper/70">No celular, o banner ocupa a largura disponível e a imagem não é cortada.</p>
          {validBanner && <div className="max-w-sm space-y-1">
            <p className="text-xs font-semibold">Prévia do artigo</p>
            {imageFailed ? <p role="status" className="text-xs">A imagem não carregou. Confira o endereço antes de salvar.</p> : (
              <div onErrorCapture={() => setImageFailed(true)}><InlineArticleBanner data={validBanner} language={language} preview /></div>
            )}
          </div>}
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
