"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { EditorialChart } from "../../publisher/blocks/EditorialChart";
import {
  milestones, scenarioNames, treasuryScenario, type PilotLanguage, type TreasuryDay, type TreasuryScenario,
} from "../../publisher/public/treasuryPilot";
import styles from "./ArticleTreasuryPilot.module.css";

const copy = {
  pt: {
    title: "Teste o caixa da família",
    note: "Simulação fictícia do artigo, em reais (BRL). O saldo inicial é de R$ 300 mil. Só muda o dia de recebimento do dividendo de R$ 400 mil.",
    select: "Quando o dividendo entra?", days: "Dia", month: "mês", today: "Hoje",
    choices: { onTime: "Dia 45 · cenário-base", late: "Dia 75 · atraso", missing: "Não recebido · estresse" },
    onlyChoices: { onTime: "Dia 45", late: "Dia 75", missing: "Não recebido" },
    first: "Primeiro déficit", none: "Nenhum em 90 dias", end: "Saldo no dia 90",
    duration: (days: number) => `O caixa fica negativo por ${days} dias.`,
    noRecovery: "O caixa não se recupera até o dia 90.",
    graph: "Saldo de caixa nos marcos de 30 dias", unit: "mil reais",
    table: "Comparar na tabela os três cenários",
    caption: "Saldos em reais após as entradas e saídas de cada dia.",
    reading: "Leitura complementar",
  },
  fr: {
    title: "Testez la trésorerie de la famille",
    note: "Simulation fictive de l’article, en réals brésiliens (BRL). Le solde initial est de 300 000 R$. Seule la date de versement du dividende de 400 000 R$ change.",
    select: "Quand le dividende est-il versé ?", days: "Jour", month: "mois", today: "Aujourd’hui",
    choices: { onTime: "Jour 45 · scénario de référence", late: "Jour 75 · retard", missing: "Pas de versement · scénario de crise" },
    onlyChoices: { onTime: "Jour 45", late: "Jour 75", missing: "Non versé" },
    first: "Premier déficit", none: "Aucun en 90 jours", end: "Solde au jour 90",
    duration: (days: number) => `Le solde reste négatif pendant ${days} jours.`,
    noRecovery: "Le solde ne redevient pas positif avant la fin des 90 jours.",
    graph: "Solde de trésorerie aux échéances de 30 jours", unit: "milliers de réals brésiliens",
    table: "Comparer les trois scénarios dans le tableau",
    caption: "Soldes en réals brésiliens après les encaissements et les décaissements du jour.",
    reading: "À lire aussi",
  },
} as const;
const chartDays: TreasuryDay[] = [0, 30, 60, 90];
const formatters = {
  pt: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }),
  fr: new Intl.NumberFormat("fr-FR", { style: "currency", currency: "BRL", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }),
};
const scenarios = Object.fromEntries(scenarioNames.map((name) => [name, treasuryScenario(name)])) as Record<TreasuryScenario, ReturnType<typeof treasuryScenario>>;

export function ArticleTreasuryPilot({ language }: { language: PilotLanguage }) {
  const c = copy[language];
  const id = useId();
  const [selected, setSelected] = useState<TreasuryScenario>("onTime");
  const current = scenarios[selected];
  const format = (amount: number) => formatters[language].format(amount);
  const dayLabel = (day: TreasuryDay) => day ? `${c.days} ${day}` : c.today;
  return (
    <div role="region" aria-labelledby={`${id}-title`} className={styles.frame} data-treasury-pilot>
      <h2 id={`${id}-title`}>{c.title}</h2>
      <p>{c.note}</p>
      <fieldset className={styles.scenarios}>
        <legend>{c.select}</legend>
        <div>
          {scenarioNames.map((name) => (
            <label key={name}>
              <input type="radio" name={`${id}-scenario`} checked={selected === name} onChange={() => setSelected(name)} />
              {c.choices[name]}
            </label>
          ))}
        </div>
      </fieldset>
      <div role="status" aria-live="polite" aria-atomic="true" className={styles.announcement}>
        <dl className={styles.result}>
          <div>
            <dt>{c.first}</dt>
            <dd data-first-deficit>{current.firstDeficit ? `${dayLabel(current.firstDeficit.day)} (${c.month} ${Math.ceil(current.firstDeficit.day / 30)}) : ${format(current.firstDeficit.balance)}` : c.none}</dd>
          </div>
          <div>
            <dt>{c.end}</dt>
            <dd data-ending-balance data-negative={current.ending < 0 || undefined}>{format(current.ending)}</dd>
          </div>
        </dl>
        {current.firstDeficit ? (
          <p className={styles.duration}>{current.duration ? c.duration(current.duration) : c.noRecovery}</p>
        ) : null}
      </div>
      <EditorialChart data={{
        title: c.graph, unit: c.unit,
        points: current.rows.filter((p) => chartDays.includes(p.day)).map((p) => ({ label: dayLabel(p.day), value: p.balance / 1000 })),
      }} language={language} scaleBounds={[-320, 520]} />
      <details className={styles.fallback}>
        <summary>{c.table}</summary>
        <table className={styles.table}>
          <caption>{c.caption}</caption>
          <thead><tr><th scope="col">{c.days}</th>{scenarioNames.map((name) => <th scope="col" key={name}>{c.onlyChoices[name]}</th>)}</tr></thead>
          <tbody>{milestones.map((day, row) => (
            <tr key={day}>
              <th scope="row">{dayLabel(day)}</th>
              {scenarioNames.map((name) => {
                const balance = scenarios[name].rows[row].balance;
                return <td key={name} data-negative={balance < 0 || undefined}>{format(balance)}</td>;
              })}
            </tr>
          ))}</tbody>
        </table>
      </details>
    </div>
  );
}

type Reading = { href: string; title: string; description: string };
export function ArticleTreasuryReading({ language, items }: { language: PilotLanguage; items: readonly Reading[] }) {
  const id = useId();
  return (
    <div role="region" aria-labelledby={id} className={styles.frame} data-treasury-reading>
      <h2 id={id}>{copy[language].reading}</h2>
      <ul className={styles.reading}>
        {items.map((item) => <li key={item.href}>
          <Link prefetch={false} href={item.href}>{item.title}</Link>
          <p>{item.description}</p>
        </li>)}
      </ul>
    </div>
  );
}
