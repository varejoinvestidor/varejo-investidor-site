import styles from "./IchimokuCrossExample.module.css";

type Language = "pt" | "en";

const copy = {
  pt: {
    kicker: "Exemplo didático · Venda",
    title: "Tenkan vermelha cruza a Kijun azul de cima para baixo",
    intro: "Nesse cenário fictício, o cruzamento acontece abaixo da nuvem azul. A Tenkan passa de acima para abaixo da Kijun; o exemplo aguarda o fechamento para considerar a hipótese, sem tratar o cruzamento como ordem.",
    lines: ["Tenkan (vermelha)", "Kijun (azul)", "Preço de fechamento", "Nuvem de venda (azul)", "Chikou (amarela)"],
    crossing: "Cruzamento",
    caption: "Desenho esquemático, sem cotação real nem escala temporal. A Chikou repete fechamentos em posições anteriores; o deslocamento foi reduzido apenas para visualização.",
    levels: [
      ["104 · Região de stop", "Resistência acima da entrada. Ultrapassar essa região invalida a hipótese de venda no exemplo."],
      ["100 · Entrada hipotética", "Abaixo do cruzamento, após o fechamento. Serve como referência para medir as distâncias, não como gatilho universal."],
      ["92 · Região de take", "Suporte abaixo da entrada, onde a queda pode perder força. É uma região de realização possível, não um alvo garantido."],
    ],
    risk: "Distâncias antes dos custos: risco de 4 pontos (104 − 100) e potencial de 8 pontos (100 − 92), ou 2:1 de retorno potencial por unidade de risco.",
    caveat: "Um cruzamento dentro da nuvem oferece menos clareza e pode falhar; spread, gaps ou derrapagem podem afetar a execução. O stop não garante o preço de saída.",
  },
  en: {
    kicker: "Educational example · Sell",
    title: "Red Tenkan crosses below the blue Kijun",
    intro: "In this fictional setup, the crossover occurs below the blue cloud. Tenkan moves from above to below Kijun; the example waits for the close before considering the setup, rather than treating the crossover as an order.",
    lines: ["Tenkan (red)", "Kijun (blue)", "Closing price", "Sell cloud (blue)", "Chikou (yellow)"],
    crossing: "Crossover",
    caption: "Schematic drawing, not a real quote or time scale. Chikou plots past-positioned closes; the shift is reduced here for visual clarity.",
    levels: [
      ["104 · Stop area", "Resistance above the entry. A move beyond this area invalidates the short hypothesis in the example."],
      ["100 · Hypothetical entry", "Below the crossover, after the close. A reference for measuring distances, not a universal trigger."],
      ["92 · Take-profit area", "Support below the entry where selling may lose momentum. A possible exit area, not a guaranteed target."],
    ],
    risk: "Before costs: 4 points of risk (104 − 100) and 8 points of potential reward (100 − 92), or 2:1 reward to risk.",
    caveat: "A crossover inside the cloud is less clear and can fail; spread, gaps or slippage can affect fills. A stop does not guarantee the exit price.",
  },
} as const;

export function IchimokuCrossExample({ lang }: { lang: Language }) {
  const c = copy[lang];
  return (
    <section className={styles.example} aria-label={c.title} data-ichimoku-cross-example>
      <header>
        <p className={styles.kicker}>{c.kicker}</p>
        <h2>{c.title}</h2>
        <p className={styles.body}>{c.intro}</p>
      </header>
      <figure className={styles.chart}>
        <svg viewBox="0 0 375 195" aria-hidden="true" focusable="false" className={styles.diagram}>
          <path className={styles.grid} d="M19 21v146h307M19 36h307M19 86h307M19 137h307" />
          <path className={styles.sellCloudDepth} d="M20 44 62 31 107 34 150 29 193 35 232 37 278 46 325 48 336 45 289 43 243 34 204 32 161 26 118 31 73 28 31 41Z" />
          <path className={styles.sellCloud} d="M20 44 62 31 107 34 150 29 193 35 232 37 278 46 325 48V67l-47-3-46-9-39-2-43-6-43 5-45-3-42 13Z" />
          <path className={styles.stopZone} d="M19 68h307v14H19z" />
          <path className={styles.takeZone} d="M19 146h307v14H19z" />
          <path className={styles.stop} d="M19 75h307" />
          <path className={styles.entry} d="M19 101h307" />
          <path className={styles.take} d="M19 153h307" />
          <polyline className={styles.price} points="32,84 59,74 86,91 113,82 140,94 167,93 194,101 221,111 248,107 275,130 306,147" />
          <polyline className={styles.chikou} points="32,94 59,93 86,101 113,111 140,107 167,130 198,147" />
          <path className={styles.kijun} d="M32 88h122v3h64v4h61v5h28" />
          <path className={styles.tenkan} d="M32 79 59 77 86 81 113 81 140 86 167 96 194 97 221 105 248 110 275 114 306 126" />
          <circle className={styles.cross} cx="145.4" cy="88" r="4.5" />
          <path className={styles.callout} d="m145.4 95 23.1 19h9" />
          <text x="180" y="117" className={styles.number}>{c.crossing}</text>
          <text x="332" y="79" className={styles.number}>104</text>
          <text x="332" y="105" className={styles.number}>100</text>
          <text x="332" y="157" className={styles.number}>92</text>
        </svg>
        <ul className={styles.legend}>
          {c.lines.map((text, i) => <li key={text}><span data-line={i} aria-hidden="true" />{text}</li>)}
        </ul>
        <figcaption className={styles.caption}>{c.caption}</figcaption>
      </figure>
      <dl className={styles.levels}>
        {c.levels.map(([title, text], i) => (
          <div key={title} data-level={i}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.body}><strong>{c.risk}</strong></p>
      <p className={styles.body}>{c.caveat}</p>
    </section>
  );
}
