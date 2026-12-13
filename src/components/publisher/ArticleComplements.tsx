"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { isRtlLocale, localeToHtmlLang, type SupportedLocale } from "../../i18n/locales";
import { complementCopy, type ComplementCopy } from "../../publisher/public/articleComplementCopy";
import type { ComplementId } from "../../publisher/public/articleComplements";
import { combineEditorialFx, FX_EXAMPLE, FX_START, parseEditorialRate } from "../../publisher/public/editorialFx";
import styles from "./ArticleComplements.module.css";

function Frame({ id, locale, title, kicker, intro, children, feature }: {
  id: string; locale: string; title: string; kicker: string; intro: string; children: ReactNode; feature: ComplementId;
}) {
  return (
    <div data-article-complement={feature} className={styles.frame} role="region" lang={locale} dir={isRtlLocale(locale) ? "rtl" : "ltr"} aria-labelledby={id}>
      <p className={styles.kicker}>{kicker}</p>
      <h2 id={id}>{title}</h2>
      <p className={styles.intro}>{intro}</p>
      {children}
    </div>
  );
}
function MfoLayers({ copy, locale }: { copy: ComplementCopy; locale: string }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const entries = useRef<Array<HTMLDetailsElement | null>>([]);
  const indexLabel = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  function syncSelection() {
    setActive(entries.current.findIndex((entry) => entry?.open));
  }
  function select(index: number) {
    entries.current.forEach((entry, i) => { if (entry) entry.open = i === index; });
    setActive(index);
  }
  return (
    <Frame id={id} locale={locale} title={copy.mfoTitle} kicker={copy.mfoKicker} intro={copy.mfoIntro} feature="mfo-layers">
      <div className={styles.layout}>
        <figure className={styles.visual}>
          <svg viewBox="0 0 350 280" aria-hidden="true" focusable="false">
            {copy.layers.map((layer, index) => {
              const y = 229 - index * 32;
              return (
                <g key={index} data-active={active === index || undefined} className={styles.layer} onClick={() => select(index)}>
                  <title>{layer[0]}</title>
                  <path className={styles.layerSide} d={`M45 ${y} L192 ${y + 25} L306 ${y + 6} v12 L192 ${y + 37} L45 ${y + 12} Z`} />
                  <path className={styles.layerTop} d={`M45 ${y} l114 -20 l147 26 l-114 19 Z`} />
                  <text x="317" y={y + 15}>{indexLabel.format(index + 1)}</text>
                </g>
              );
            })}
          </svg>
          <figcaption>{copy.mfoCaption}<noscript> {copy.mfoNoJs}</noscript></figcaption>
        </figure>
        <div className={styles.layers}>
          {copy.layers.map(([title, question, action], index) => (
            <details key={index} open={index === 0} {...{ name: `${id}-layers` }} onToggle={syncSelection} ref={(el) => { entries.current[index] = el; }}>
              <summary><span aria-hidden="true">{indexLabel.format(index + 1)}</span>{title}</summary>
              <p><strong>{copy.question}:</strong> {question}</p>
              <p><strong>{copy.action}:</strong> {action}</p>
            </details>
          ))}
        </div>
      </div>
    </Frame>
  );
}
function IndiaFx({ copy, locale }: { copy: ComplementCopy; locale: string }) {
  const id = useId();
  const [editable, setEditable] = useState(false);
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 6, useGrouping: false });
  const [assetInput, setAsset] = useState(() => plain.format(FX_EXAMPLE.asset));
  const [currencyInput, setCurrency] = useState(() => plain.format(FX_EXAMPLE.currency));
  useEffect(() => { setEditable(true); }, []);
  const asset = parseEditorialRate(assetInput);
  const currency = parseEditorialRate(currencyInput);
  const valid = asset !== null && currency !== null;
  const outcome = valid ? combineEditorialFx(asset, currency) : null;
  const pct = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 2 });
  const formatPct = (n: number) => pct.format(Math.abs(n) < .005 ? 0 : n / 100);
  const cash = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const factors = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 6 });
  const bars = outcome && valid ? [asset, currency, outcome.returnRate] : null;
  const scale = Math.max(5, ...(bars ?? []).map(Math.abs));
  return (
    <Frame id={id} locale={locale} title={copy.fxTitle} kicker={`${copy.fxKicker} · ${copy.mock}`} intro={copy.fxIntro} feature="india-fx">
      <div className={styles.layout}>
        <div>
          <fieldset className={styles.fields} aria-describedby={`${id}-fx-help`} disabled={!editable}>
            <legend>{copy.rates}</legend>
            <label htmlFor={`${id}-asset`}>{copy.assetInput}</label>
            <input id={`${id}-asset`} inputMode="decimal" maxLength={15} value={assetInput} aria-invalid={asset === null || undefined} onChange={(e) => setAsset(e.target.value)} />
            <label htmlFor={`${id}-currency`}>{copy.currencyInput}</label>
            <input id={`${id}-currency`} inputMode="decimal" maxLength={15} value={currencyInput} aria-invalid={currency === null || undefined} onChange={(e) => setCurrency(e.target.value)} />
            <p id={`${id}-fx-help`}>{copy.bounds}</p>
            <button type="button" onClick={() => { setAsset(plain.format(FX_EXAMPLE.asset)); setCurrency(plain.format(FX_EXAMPLE.currency)); }}>{copy.reset}</button>
          </fieldset>
          <p role="status" aria-live="polite" aria-atomic="true" className={styles.result}>
            {outcome ? <bdi dir="ltr">({factors.format(outcome.assetFactor)} × {factors.format(outcome.currencyFactor)}) − {plain.format(1)} = {formatPct(outcome.returnRate)}</bdi> : copy.badInput}
          </p>
          <dl className={styles.values}>
            <div><dt>{copy.opening}</dt><dd>{plain.format(FX_START)}</dd></div>
            <div><dt>{copy.ending}</dt><dd data-fx-end>{outcome ? cash.format(outcome.end) : "—"}</dd></div>
          </dl>
          <p className={styles.costs}>{copy.costs}</p>
          <noscript><p className={styles.costs}>{copy.noJs}</p></noscript>
        </div>
        <figure className={styles.visual}>
          <ul className={styles.bars}>
            {[copy.asset, copy.currency, copy.return].map((label, index) => {
              const value = bars?.[index];
              const delta = (value ?? 0) / scale * 100;
              return (
                <li key={index} data-negative={value !== undefined && value < 0 || undefined}>
                  <div><span>{label}</span><strong>{value === undefined ? "—" : formatPct(value)}</strong></div>
                  <svg viewBox="0 0 206 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                    <rect className={styles.barTrack} x="1" y="4" width="200" height="13" rx="2" />
                    {delta !== 0 ? <>
                      <path className={styles.barTop} d={`M${Math.min(101, 101 + delta)} 6 l4 -4 h${Math.abs(delta)} l-4 4 Z`} />
                      <rect className={styles.barFill} x={Math.min(101, 101 + delta)} y="6" width={Math.abs(delta)} height="11" />
                    </> : null}
                    <line className={styles.barZero} x1="101" x2="101" y1="1" y2="19" />
                  </svg>
                </li>
              );
            })}
          </ul>
          <figcaption>{copy.chart}</figcaption>
        </figure>
      </div>
    </Frame>
  );
}

export function ArticleComplement({ id, language }: { id: ComplementId; language: SupportedLocale }) {
  const copy = complementCopy[language];
  if (!copy) return null;
  const locale = language === "tl" ? "fil" : localeToHtmlLang(language);
  return id === "mfo-layers" ? <MfoLayers copy={copy} locale={locale} /> : <IndiaFx copy={copy} locale={locale} />;
}
