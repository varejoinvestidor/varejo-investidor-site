"use client";

import { useState } from "react";
import { fiiGalleryUkMs, localFiiScenes } from "../../data/fiiMarketUkMs";
import type { NativeMarketLocale } from "../../data/marketUkMsCopy";
import { fiiMarketScenes } from "../../data/fiiMarketScenes";
import { MarketEditorialScene } from "./EtfEditorialScene";
import styles from "./FiiPageNavigation.module.css";

const guideLinks = [
  { id: "fii-basicos", title: "Primeiros passos" },
  { id: "fii-arquitetura-titulo", title: "Como o fundo funciona" },
  { id: "market-worked-case", title: "Exemplo de vacância" },
  { id: "atlas-do-mercado", title: "Mapa 3D" },
  { id: "fii-perguntas", title: "Perguntas frequentes" },
  { id: "fii-experiencia", title: "Cenários interativos" },
] as const;

export function FiiPageNavigation() {
  return (
    <nav className={styles.journey} aria-label="Navegação do guia de fundos imobiliários">
      <div className={styles.wrap}>
        <p className={styles.kicker}>Neste guia de FIIs</p>
        <ul className={styles.shortcuts}>
          {guideLinks.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`}><span>{title}</span><span aria-hidden="true">↓</span></a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

const scenarioLabels = ["Contrato e caixa", "Vacância", "Imóveis e recebíveis", "Concentração de risco"] as const;

export function FiiScenarioGallery({ locale }: { locale?: NativeMarketLocale }) {
  const [active, setActive] = useState(0);
  const copy = locale ? fiiGalleryUkMs[locale] : null;
  const scene = (locale ? localFiiScenes(locale) : fiiMarketScenes)[active];
  return (
    <section id="fii-experiencia" className={styles.gallery} aria-labelledby="fii-cenarios">
      <div className={styles.wrap}>
        <p className={styles.kicker}>{copy?.kicker ?? "Aplicação prática"}</p>
        <h2 id="fii-cenarios">{copy?.title ?? "Explore os cenários de FIIs"}</h2>
        <p className={styles.intro}>{copy?.intro ?? "Escolha um cenário para comparar situações do dia a dia de um fundo imobiliário."}</p>
        <div className={styles.scenarioPicker} role="group" aria-label={copy?.group ?? "Escolher cenário"}>
          {(copy?.labels ?? scenarioLabels).map((label, index) => (
            <button key={label} type="button" aria-pressed={active === index} aria-controls="fii-cenario-painel" onClick={() => setActive(index)}>{label}</button>
          ))}
        </div>
        <p className="sr-only" role="status">{scene.title}</p>
        <div id="fii-cenario-painel" className={styles.scenarioPanel}>
          <MarketEditorialScene key={scene.title} scene={scene} index={active} locale={locale ?? "pt"} slug="fundos-imobiliarios" copy={copy?.scene} />
        </div>
      </div>
    </section>
  );
}
