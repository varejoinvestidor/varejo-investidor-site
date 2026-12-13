import styles from "./IchimokuCandleArticle.module.css";

const examples = [
  {
    id: "nuvem", number: "02", title: "O fechamento é o mesmo. A posição mudou?",
    prompt: "Compare os dois casos. Em qual deles o fechamento está acima da nuvem?",
    rowLabel: "Limites da nuvem",
    readings: ["99 a 103", "104 a 107"],
    wrong: "No cenário B, 105 está entre 104 e 107, portanto dentro da nuvem.",
    right: "No cenário A, 105 é maior que o limite superior de 103. No B, 105 está dentro da faixa de 104 a 107. A posição em relação à nuvem muda a leitura, mas não prevê o próximo movimento.",
  },
  {
    id: "linhas", number: "03", title: "Um cruzamento ou apenas a posição das linhas?",
    prompt: "Compare o mesmo fechamento em dois contextos. Só estes números confirmam um cruzamento da Tenkan com a Kijun?",
    rowLabel: "Tenkan / Kijun",
    readings: ["106 / 103", "103 / 106"],
    wrong: "A ordem das linhas em um único candle mostra a posição atual, não uma mudança de ordem.",
    right: "Não. No A a Tenkan está acima da Kijun; no B está abaixo. Nos dois casos, o fechamento 105 fica entre as linhas. Para identificar um cruzamento é preciso observar os candles anteriores do mesmo cenário.",
  },
] as const;

export function IchimokuCandleExercises() {
  return examples.map((item) => {
    const cloud = item.id === "nuvem";
    return (
      <div key={item.id} className={`${styles.frame} ${styles.exercise}`} data-ichimoku-exercise={item.id}
        role="region" aria-labelledby={`ichimoku-exercise-${item.id}`} lang="pt-BR">
        <p className={styles.kicker}>Exemplo {item.number} <span>Dados fictícios</span></p>
        <h3 id={`ichimoku-exercise-${item.id}`}>{item.title}</h3>
        <p>{item.prompt}</p>
        <table aria-label={cloud ? "Posição do fechamento e limites da nuvem" : "Posição do fechamento, Tenkan e Kijun"}>
          <thead><tr><th scope="col">Cenário</th><th scope="col">Fechamento</th><th scope="col">{item.rowLabel}</th></tr></thead>
          <tbody>{item.readings.map((reading,i)=><tr key={reading}><th scope="row">{i === 0 ? "A" : "B"}</th><td>105</td><td>{reading}</td></tr>)}</tbody>
        </table>
        {cloud && (
          <details className={`${styles.fallback} ${styles.harpiaGuide}`}>
            <summary>Ver a dica da Harpia</summary>
            <div className={styles.harpiaGuideBody}>
              <span className={styles.harpiaSprite} data-ichimoku-pet aria-hidden="true" />
              <p>Primeiro, compare 105 com o limite superior de cada faixa. Se não estiver acima, confira se está entre os dois limites.</p>
            </div>
          </details>
        )}
        <div className={styles.choices}>
          <details name={`ichimoku-test-${item.id}`} className={`${styles.fallback} ${styles.reading}`}>
            <summary>{cloud ? "Cenário A" : "Sim, basta a ordem atual"}</summary>
            <p data-result={cloud ? "correct" : "try-again"}><strong>{cloud ? "Correto. " : "Não basta. "}</strong>{cloud ? item.right : item.wrong}</p>
          </details>
          <details name={`ichimoku-test-${item.id}`} className={`${styles.fallback} ${styles.reading}`}>
            <summary>{cloud ? "Cenário B" : "Não, faltam candles anteriores"}</summary>
            <p data-result={cloud ? "try-again" : "correct"}><strong>{cloud ? "Tente de novo. " : "Correto. "}</strong>{cloud ? item.wrong : item.right}</p>
          </details>
        </div>
      </div>
    );
  });
}
