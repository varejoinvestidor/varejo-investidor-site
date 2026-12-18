import { isRtlLocale, localeToHtmlLang, translations, type Locale } from "../../i18n";
import { platformSources } from "./platformEditorial";
import { getCTraderDownloads } from "./ctraderDownloadCopy";
import s from "./platformEditorial.module.css";

export function CTraderDownloads({ locale }: { locale: Locale }) {
  const { lang, copy } = getCTraderDownloads(locale);
  const isRollout = lang === "uk" || lang === "ms";
  const fxpro = isRollout ? null : translations[lang].brokers.forex.link;
  const desktop = `https://${lang === "pt" || lang === "es" ? lang : "www"}.fxpro.com/trading-platforms/ctrader`;
  const devices = [
    { name: "Windows / macOS", label: copy.desktop, href: desktop, path: "M3 4h18v12H3z M12 16v4 M8 20h8 M12 7v5 M9 10l3 3 3-3" },
    { name: "Android", label: copy.android, href: "https://play.google.com/store/apps/details?id=com.fxproctrader.ct", path: "M5 4l15 8-15 8z M5 4l9 8-9 8" },
    { name: "iPhone / iPad", label: copy.ios, href: `https://apps.apple.com/${lang === "pt" ? "br" : lang === "es" ? "es" : "gb"}/app/fxpro-ctrader/id838925664`, path: "M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z M10 18h4 M12 7v6 M9 10l3 3 3-3" },
  ];
  return (
    <section id="downloads-ctrader" className={`${s.wrap} ${s.section} ${s.rule} ${s.anchor}`} aria-labelledby="ctrader-download-title" lang={localeToHtmlLang(lang)} dir={isRtlLocale(lang) ? "rtl" : "ltr"}>
      <h2 id="ctrader-download-title" className={s.heading}>{copy.title}</h2>
      <p className={s.lead}><strong>{copy.free}</strong></p>
      <div className={`${s.grid} mt-5`}>
        {devices.map(({name,label,href,path}) => (
          <article className={s.card} key={name}>
            <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
            <h3 className={s.cardTitle}>{name}</h3>
            {!isRollout ? <div className={s.actions}><a href={href} target="_blank" rel="noopener noreferrer" className={s.button}>{label} <span aria-hidden="true">↗</span></a></div> : null}
          </article>
        ))}
      </div>
      {!isRollout ? <a className={`${s.link} mt-4 inline-block`} href="https://ct.fxpro.com/" target="_blank" rel="noopener noreferrer">{copy.web} <span aria-hidden="true">↗</span></a> : null}
      <h3 className={`${s.cardTitle} mt-8`}>{copy.connect}</h3>
      <ol role="list" className={`${s.grid} ${s.steps} mt-4`}>
        {copy.steps.map(step => <li key={step} className={s.callout}>{step}</li>)}
      </ol>
      <p className={`${s.copy} mt-4`}>{copy.demo}</p>
      <p className={`${s.copy} mt-2`}>{copy.risk}</p>
      <div className={s.actions}>
        {fxpro && <a href={fxpro} target="_blank" rel="noopener noreferrer sponsored" className={s.button}>{copy.cta} <span aria-hidden="true">↗</span></a>}
        <a href={isRollout ? platformSources.ctrader : "https://www.fxpro.com/help-section/faq"} target="_blank" rel="noopener noreferrer" className={s.secondary}>{copy.guide} <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
