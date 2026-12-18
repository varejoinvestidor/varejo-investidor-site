"use client";

import { useId, useState } from "react";
import styles from "./IchimokuScenes.module.css";

import type { IchimokuLang as Language } from "../../data/ichimokuRolloutUi";
type Tone = "buy" | "sell" | "neutral";
type Scenario = { tone: Tone; label: string; title: string; text: string; prices: number[]; cloud: number[] };
type Module = { title: string; intro: string; options: Scenario[] };

const regimes = {
  buy: { prices: [77, 73, 77, 62, 65, 48, 53, 39, 43, 30], cloud: [114, 116, 112, 110, 104, 101, 98, 94, 89, 84, 82, 75] },
  sell: { prices: [54, 62, 57, 71, 77, 74, 90, 97, 94, 109], cloud: [30, 33, 34, 35, 38, 41, 44, 47, 48, 51, 55, 56] },
  neutral: { prices: [78, 67, 83, 80, 67, 76, 89, 74, 85, 80], cloud: [68, 67, 65, 66, 65, 66, 68, 69, 69, 67, 67, 67] },
} satisfies Record<Tone, { prices: number[]; cloud: number[] }>;

const retests = {
  buy: { prices: [94, 83, 87, 67, 55, 63, 69, 73, 59, 47], cloud: [114, 112, 111, 106, 101, 95, 93, 86, 82, 81, 79, 75] },
  sell: { prices: [54, 66, 60, 78, 95, 87, 80, 78, 93, 109], cloud: [32, 33, 33, 38, 42, 45, 48, 49, 50, 54, 57, 60] },
  neutral: { prices: [82, 79, 86, 78, 72, 55, 62, 80, 90, 81], cloud: [67, 68, 66, 67, 67, 65, 64, 65, 67, 66, 68, 68] },
} satisfies typeof regimes;

type Translated = { title: string; intro: string; options: [Tone, string, string, string][] };
const copy: Record<Language, { heading: string; lead: string; scenario: string; choose: string; fictitious: string; price: string; chikou: string; cloud: Record<Tone, string>; modules: Translated[] }> = {
  pt: {
    heading: "Ichimoku na prática: cenários 3D", lead: "Alterne as situações e compare preço, nuvem e Chikou no mesmo desenho.",
    scenario: "Cenário 3D", choose: "Escolher situação", fictitious: "Desenho didático, sem escala temporal ou cotação real.",
    price: "Candles de preço", chikou: "Chikou (fechamento deslocado para trás)",
    cloud: { buy: "Nuvem vermelha · compra", sell: "Nuvem azul · venda", neutral: "Nuvem neutra · consolidação" },
    modules: [
      { title: "01. Onde está o preço?", intro: "A posição dos candles ajuda a separar tendência e indefinição.", options: [
        ["buy", "Compra", "Preço acima da nuvem", "O preço e a Chikou aparecem acima de suas referências. Esse alinhamento favorece uma leitura de alta, mas não transforma a cor da nuvem em ordem."],
        ["sell", "Venda", "Preço abaixo da nuvem", "Os candles ficam sob a nuvem azul, enquanto a Chikou fica sob os candles da região histórica. A leitura é de pressão vendedora, não de venda imediata."],
        ["neutral", "Consolidação", "Preço dentro da nuvem", "Candles e Chikou se misturam às suas referências. A falta de separação torna o cenário menos claro e aumenta a chance de sinais contraditórios."],
      ] },
      { title: "02. O que acontece depois do rompimento?", intro: "O comportamento após o movimento inicial pode confirmar ou enfraquecer a hipótese.", options: [
        ["buy", "Reteste de alta", "O preço volta à borda superior", "O recuo se aproxima da nuvem vermelha sem voltar a se estabelecer dentro dela. A recuperação dos candles sustenta a hipótese de suporte; não a garante."],
        ["sell", "Reteste de baixa", "O preço testa a região por baixo", "A recuperação alcança a vizinhança da borda inferior da nuvem azul e perde força. O exemplo ilustra resistência, sem sugerir o ponto de entrada."],
        ["neutral", "Falso rompimento", "O preço sai e volta", "A ultrapassagem da borda dura pouco e os candles voltam para a nuvem. A Chikou encontra a região dos candles históricos, deixando o quadro sem confirmação."],
      ] },
    ],
  },
  en: {
    heading: "Ichimoku in practice: 3D scenarios", lead: "Switch between setups to compare price, cloud and Chikou in one view.",
    scenario: "3D scenario", choose: "Choose a setup", fictitious: "Educational diagram, not a time scale or live quote.",
    price: "Price candles", chikou: "Chikou (close shifted back)",
    cloud: { buy: "Red cloud · buy", sell: "Blue cloud · sell", neutral: "Neutral cloud · consolidation" },
    modules: [
      { title: "01. Where is price?", intro: "The candles’ position helps distinguish a trend from an unclear market.", options: [
        ["buy", "Buy", "Price above the cloud", "Price and Chikou appear above their respective references. This supports a bullish reading, but the cloud’s color is not an order."],
        ["sell", "Sell", "Price below the cloud", "Candles trade below the blue cloud and Chikou is below the candles in its historical area. That indicates selling pressure, not an immediate sell signal."],
        ["neutral", "Consolidation", "Price inside the cloud", "Candles and Chikou overlap their references. The lack of separation makes the setup harder to read and increases the chance of conflicting signals."],
      ] },
      { title: "02. What follows the breakout?", intro: "Behavior after the initial move can support or undermine the hypothesis.", options: [
        ["buy", "Bullish retest", "Price returns to the upper edge", "The pullback approaches the red cloud without settling back inside it. The next candles recover, supporting but not proving the support hypothesis."],
        ["sell", "Bearish retest", "Price retests from below", "The bounce nears the lower edge of the blue cloud and fades. This illustrates resistance without suggesting an entry point."],
        ["neutral", "False breakout", "Price breaks out and returns", "The move beyond the edge is short-lived and candles return into the cloud. Chikou meets the historical candles, leaving the setup unconfirmed."],
      ] },
    ],
  },
  uk: {
    "heading": "Ichimoku на практиці: сценарії в 3D",
    "lead": "Перемикайте сценарії, щоб зіставити ціну, хмару й Chikou на одній схемі.",
    "scenario": "Сценарій у 3D",
    "choose": "Оберіть сценарій",
    "fictitious": "Навчальна схема, а не шкала часу чи реальні котирування.",
    "price": "Цінові свічки",
    "chikou": "Chikou (закриття зі зсувом назад)",
    "cloud": {
      "buy": "Червона хмара · купівля",
      "sell": "Синя хмара · продаж",
      "neutral": "Нейтральна хмара · консолідація"
    },
    "modules": [
      {
        "title": "01. Де ціна?",
        "intro": "Положення свічок допомагає відрізнити тренд від невизначеності.",
        "options": [
          [
            "buy",
            "Купівля",
            "Ціна вище хмари",
            "Ціна й Chikou вищі за відповідні орієнтири. Це підтримує висхідне прочитання, але колір хмари не є наказом."
          ],
          [
            "sell",
            "Продаж",
            "Ціна нижче хмари",
            "Свічки під синьою хмарою, а Chikou нижче свічок історичної ділянки. Це тиск продавців, а не сигнал для негайного продажу."
          ],
          [
            "neutral",
            "Консолідація",
            "Ціна в хмарі",
            "Свічки й Chikou перекривають свої орієнтири. Невеликий розрив ускладнює прочитання й підвищує ризик суперечливих сигналів."
          ]
        ]
      },
      {
        "title": "02. Що стається після пробою?",
        "intro": "Рух після пробою може підтримати або послабити гіпотезу.",
        "options": [
          [
            "buy",
            "Повторний тест після зростання",
            "Ціна повертається до верхньої межі",
            "Ціна наближається до червоної хмари, але не закріплюється в ній. Наступні свічки відновлюються й підтримують гіпотезу підтримки, не гарантуючи її."
          ],
          [
            "sell",
            "Повторний тест після падіння",
            "Ціна тестує ділянку знизу",
            "Відскок наближається до нижньої межі синьої хмари та слабшає. Приклад ілюструє опір, а не точку входу."
          ],
          [
            "neutral",
            "Хибний пробій",
            "Ціна виходить і повертається",
            "Ціна ненадовго виходить за межу, а потім свічки повертаються в хмару. Chikou зустрічає історичні свічки, і підтвердження немає."
          ]
        ]
      }
    ]
  },
  ms: {
    "heading": "Ichimoku dalam amalan: senario 3D",
    "lead": "Tukar senario untuk membandingkan harga, awan dan Chikou pada rajah yang sama.",
    "scenario": "Senario 3D",
    "choose": "Pilih senario",
    "fictitious": "Rajah pendidikan, bukan skala masa atau sebut harga sebenar.",
    "price": "Batang lilin harga",
    "chikou": "Chikou (harga penutup dianjak ke belakang)",
    "cloud": {
      "buy": "Awan merah · belian",
      "sell": "Awan biru · jualan",
      "neutral": "Awan neutral · pengukuhan harga"
    },
    "modules": [
      {
        "title": "01. Di manakah harga?",
        "intro": "Kedudukan batang lilin membantu membezakan trend daripada keadaan tidak menentu.",
        "options": [
          [
            "buy",
            "Belian",
            "Harga di atas awan",
            "Harga dan Chikou berada di atas rujukan masing-masing. Ini menyokong bacaan kenaikan, tetapi warna awan bukan arahan dagangan."
          ],
          [
            "sell",
            "Jualan",
            "Harga di bawah awan",
            "Batang lilin berada di bawah awan biru, dan Chikou di bawah batang lilin lampau pada kedudukannya. Ini menunjukkan tekanan jualan, bukan arahan jual serta-merta."
          ],
          [
            "neutral",
            "Pengukuhan harga",
            "Harga di dalam awan",
            "Batang lilin dan Chikou bertindih dengan rujukan masing-masing. Keadaan itu lebih sukar dibaca dan boleh memberikan isyarat bercanggah."
          ]
        ]
      },
      {
        "title": "02. Apa berlaku selepas penembusan?",
        "intro": "Pergerakan selepas penembusan awal boleh menyokong atau melemahkan hipotesis.",
        "options": [
          [
            "buy",
            "Ujian semula selepas kenaikan",
            "Harga kembali ke sempadan atas",
            "Harga menghampiri awan merah tanpa kekal di dalamnya. Batang lilin seterusnya pulih, menyokong hipotesis sokongan tanpa membuktikannya."
          ],
          [
            "sell",
            "Ujian semula selepas penurunan",
            "Harga menguji kawasan dari bawah",
            "Lantunan menghampiri sempadan bawah awan biru lalu lemah. Contoh ini menggambarkan rintangan tanpa mencadangkan aras masuk."
          ],
          [
            "neutral",
            "Penembusan palsu",
            "Harga menembusi lalu kembali",
            "Penembusan berakhir dengan cepat dan batang lilin kembali ke awan. Chikou bertemu batang lilin lampau, jadi hipotesis tidak disahkan."
          ]
        ]
      }
    ]
  },
};

const xAt = (index: number) => 43 + index * 29;
const series = (ordinates: number[], yOffset = 0, xOffset = 0) =>
  ordinates.map((value, index) => `${xAt(index) + xOffset},${value + yOffset}`);
function ribbon(top: string[], bottom: string[]) {
  return [...top, ...bottom.slice().reverse()].join(" ");
}

function SceneDiagram({ current }: { current: Scenario }) {
  const top = series(current.cloud);
  const bottom = series(current.cloud, 21);
  const depthTop = series(current.cloud, -10, 12);
  const depthBottom = series(current.cloud, 11, 12);
  // Chikou reuses the same close values and is drawn four schematic steps earlier.
  const chikou = series(current.prices.slice(4));
  return (
    <svg viewBox="0 0 400 167" className={styles.drawing} aria-hidden="true" focusable="false">
      <path className={styles.floor} d="M23 147h335l24-24H47Z" />
      <path className={styles.grid} d="M23 147h335l24-24H47ZM37 133h335M51 147l24-24m20 24 24-24m20 24 24-24m20 24 24-24m20 24 24-24m20 24 24-24m20 24 24-24m20 24 24-24M43 21h318M43 52h318M43 84h318M43 116h318" />
      <path className={styles.now} d={`M${xAt(9) + 13} 12v137`} />
      <g className={styles.cloud} data-tone={current.tone}>
        <polygon className={styles.shadow} points={ribbon(bottom, depthBottom)} />
        <polygon className={styles.face} points={ribbon(top, bottom)} />
        <polygon className={styles.top} points={ribbon(top, depthTop)} />
        <polygon className={styles.side} points={[top.at(-1), depthTop.at(-1), depthBottom.at(-1), bottom.at(-1)].join(" ")} />
        <polyline className={styles.edge} points={top.join(" ")} />
        <polyline className={styles.edge} points={bottom.join(" ")} />
      </g>
      <g className={styles.candles}>
        {current.prices.map((close, index) => {
          const open = index ? current.prices[index - 1] : close + 4;
          const x = xAt(index);
          const top = Math.min(open, close);
          const base = Math.max(open, close);
          return (
            <g key={index} data-up={close <= open}>
              <path d={`M${x} ${top - 6}V${base + 6}`} />
              <rect x={x - 4} y={top} width={8} height={Math.max(3, base - top)} rx="1" />
            </g>
          );
        })}
      </g>
      <polyline className={styles.chikou} points={chikou.join(" ")} />
    </svg>
  );
}

function Scene({ config, lang }: { config: Module; lang: Language }) {
  const [index, setIndex] = useState(0);
  const id = useId();
  const c = copy[lang];
  const current = config.options[index];
  return (
    <figure className={styles.scene} aria-labelledby={`${id}-title`} data-ichimoku-scene data-active-tone={current.tone}>
      <figcaption>
        <p className={styles.kicker}>{c.scenario}</p>
        <h3 id={`${id}-title`}>{config.title}</h3>
        <p className={styles.muted}>{config.intro}</p>
      </figcaption>
      <div role="group" aria-label={c.choose} className={styles.controls}>
        {config.options.map((option, i) => (
          <button key={option.tone} type="button" data-tone={option.tone}
            aria-pressed={i === index} aria-controls={`${id}-result`} onClick={() => setIndex(i)}>
            {option.label}
          </button>
        ))}
      </div>
      <div id={`${id}-result`} aria-live="polite" aria-atomic="true">
        <div className={styles.canvas}>
          <SceneDiagram current={current} />
          <ul className={styles.legend}>
            <li><span data-sample="price" aria-hidden="true" />{c.price}</li>
            <li><span data-sample={current.tone} aria-hidden="true" />{c.cloud[current.tone]}</li>
            <li><span data-sample="chikou" aria-hidden="true" />{c.chikou}</li>
          </ul>
        </div>
        <h4 className={styles.resultTitle}>{current.title}</h4>
        <p className={styles.muted}>{current.text}</p>
      </div>
      <p className={styles.note}>{c.fictitious}</p>
    </figure>
  );
}

export function IchimokuScenes({ lang }: { lang: Language }) {
  const { heading, lead, modules } = copy[lang];
  const headingId = useId();
  const illustrated = modules.map<Module>((module, i) => ({
    ...module,
    options: module.options.map(([tone, label, title, text]) => ({
      tone, label, title, text, ...(i ? retests[tone] : regimes[tone]),
    })),
  }));
  return (
    <div className={styles.experience} aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      <p className={styles.lead}>{lead}</p>
      <div className={styles.layout}>
        {illustrated.map((config) => <Scene key={config.title} config={config} lang={lang} />)}
      </div>
    </div>
  );
}
