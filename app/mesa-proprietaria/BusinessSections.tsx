import { withEstablishedLocaleCopy, type EstablishedLocale } from "../../src/i18n/locales";
import { localeToHtmlLang, type SupportedLocale } from "../../src/i18n/locales";
import { businessPt, type DeskBusinessCopy } from "./business-copy";
import { businessEu } from "./business-eu";
import { businessAsia } from "./business-asia";
import { businessOther } from "./business-other";
import { rolloutDeskBusiness } from "./copy-rollout";
import styles from "./prop-desk.module.css";

export const businessCopy: Record<SupportedLocale, DeskBusinessCopy> = { ...withEstablishedLocaleCopy({ pt: businessPt, ...businessEu, ...businessAsia, ...businessOther } satisfies Record<EstablishedLocale, DeskBusinessCopy>), ...rolloutDeskBusiness };

const assessmentFee = 150;
const eligibleSimulatedResult = 1200;
const contractualShare = 0.8;
const grossPayout = eligibleSimulatedResult * contractualShare;
const initial = 50000;
const maxLoss = 2500;
const peak = 51000;
const payouts = [assessmentFee, eligibleSimulatedResult, grossPayout, grossPayout - assessmentFee, -assessmentFee];
const floors = [[initial - maxLoss, initial - maxLoss], [initial - maxLoss, peak - maxLoss]];

function asDollars(locale: SupportedLocale) {
  return new Intl.NumberFormat(locale === "tl" ? "fil" : localeToHtmlLang(locale), {style:"currency",currency:"USD",currencyDisplay:"code",maximumFractionDigits:0});
}

export function DeskBusinessModels({ locale }: { locale: SupportedLocale }) {
  const c = businessCopy[locale];
  return <section id="negocio" className={styles.section}>
    <h2 id="negocio-title">{c.business}</h2>
    <p>{c.intro}</p>
    <table aria-labelledby="negocio-title" className={`${styles.table} ${styles.comparison}`} role="table">
      <thead role="rowgroup"><tr role="row">{c.headings.map(h => <th key={h} scope="col" role="columnheader">{h}</th>)}</tr></thead>
      <tbody role="rowgroup">{c.models.map(([label, economics, terms]) => <tr key={label} role="row">
        <th scope="row" role="rowheader">{label}</th>
        <td role="cell"><span className={styles.compactLabel} aria-hidden="true">{c.headings[1]}</span>{economics}</td>
        <td role="cell"><span className={styles.compactLabel} aria-hidden="true">{c.headings[2]}</span>{terms}</td>
      </tr>)}</tbody>
    </table>
    <aside className={styles.example}><p>{c.incentives}</p></aside>
  </section>;
}

export function DeskBusinessExamples({ locale }: { locale: SupportedLocale }) {
  const c = businessCopy[locale];
  const money = asDollars(locale);
  return <section id="demonstrativos" className={styles.section}>
    <div className={styles.examplesGrid}>
      <article className={styles.card}>
        <h2 id="demonstrativo-pagamento">{c.scenarios}</h2>
        <p>{c.assumptions}</p>
        <table aria-labelledby="demonstrativo-pagamento" className={styles.table}>
          <tbody>{c.funds.map((label, i) => <tr key={label} className={i === 3 ? styles.total : undefined}>
            <th scope="row">{label}</th><td className={styles.num}><bdi>{money.format(payouts[i])}</bdi></td>
          </tr>)}</tbody>
        </table>
      </article>
      <article className={styles.card}>
        <h2 id="demonstrativo-limites">{c.floors}</h2>
        <p>{c.floorIntro}</p>
        <table aria-labelledby="demonstrativo-limites" className={styles.table}>
          <thead><tr>{c.floorColumns.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{c.floorRows.map((label, i) => <tr key={label}>
            <th scope="row">{label}</th>
            {floors[i].map((value, col) => <td key={col} className={styles.num}><bdi>{money.format(value)}</bdi></td>)}
          </tr>)}</tbody>
        </table>
        <p className={styles.floorNote}>{c.floorNote}</p>
      </article>
    </div>
    <aside className={styles.example}><p>{c.contracts}</p></aside>
  </section>;
}
