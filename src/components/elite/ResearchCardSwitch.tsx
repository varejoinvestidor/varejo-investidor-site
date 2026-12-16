"use client";

import { Children, useId, useState, type ReactNode } from "react";
import styles from "./ResearchCardSwitch.module.css";

export function ResearchCardSwitch({ name, title, labels, children }: {
  name: string;
  title: string;
  labels: readonly string[];
  children: ReactNode;
}) {
  const cards = Children.toArray(children);
  const id = useId();
  const [selected, setSelected] = useState(0);
  return (
    <div className={styles.switcher} data-research-card-switch={name} data-columns={cards.length}>
      <div role="group" aria-label={title} className={styles.selector}>
        {labels.map((label, index) => (
          <button key={index} type="button" aria-pressed={selected === index}
            aria-controls={`${id}-card-${index}`} onClick={() => setSelected(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className={styles.cards}>
        {cards.map((card, index) => (
          <div key={index} id={`${id}-card-${index}`} data-research-switch-panel
            data-selected={selected === index} className={styles.panel}>
            {card}
          </div>
        ))}
      </div>
    </div>
  );
}
