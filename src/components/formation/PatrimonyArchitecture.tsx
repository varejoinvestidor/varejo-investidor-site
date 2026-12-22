import Image from "next/image";
import { formationPatrimonyArchitecture } from "../../data/formationPatrimonyArchitecture";
import { getNativeHarpiaLocale, getNativeLevelLocale } from "../../data/nativeLevelLocale";
import styles from "./PatrimonyArchitecture.module.css";

type Level = keyof typeof formationPatrimonyArchitecture;
export function PatrimonyArchitecture({ level, locale }: {level:Level;locale:string}) {
  const lang=locale === "pt" || locale === "es" ? locale : "en";
  const native=getNativeLevelLocale(locale);
  const harpia=level === "harpia" ? getNativeHarpiaLocale(locale) : null;
  const data=harpia?.architecture ?? native?.architecture[level] ?? formationPatrimonyArchitecture[level][lang];
  const layersTitle=harpia?.labels.layersTitle ?? native?.ui.layersTitle ?? {pt:"Camadas da estrutura",en:"Layers of the structure",es:"Capas de la estructura"}[lang];
  return (
    <section id="arquitetura-patrimonial" data-formation-architecture={level} className={styles.section} lang={native || harpia ? locale : lang === "pt" ? "pt-BR" : lang} dir="ltr" aria-labelledby={`patrimony-${level}`}>
      <div className={styles.wrap}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>{data.kicker}</p>
            <h2 id={`patrimony-${level}`}>{data.title}</h2>
            <p className={styles.intro}>{data.intro}</p>
          </div>
          <figure className={styles.illustration}>
            <Image src={`/formation/patrimony-${level}.webp`} alt="" width={750} height={500} sizes="(min-width: 780px) 42vw, 90vw" unoptimized loading="lazy" />
          </figure>
        </header>
        <div className={styles.content}>
          <div>
            <h3>{layersTitle}</h3>
            <ol className={styles.layers}>
              {data.layers.map(({title,body},i)=><li key={title}>
                <span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
                <div><h4>{title}</h4><p>{body}</p></div>
              </li>)}
            </ol>
          </div>
          <div className={styles.side}>
            <aside className={styles.tempo}><h3>{data.speedTitle}</h3><p>{data.speed}</p></aside>
            <div className={styles.flow}><h3>{data.incomeTitle}</h3>
              <ol>
                {data.incomeFlow.map((step,i)=><li key={step}><span aria-hidden="true">{i+1}</span><strong>{step}</strong></li>)}
              </ol>
            </div>
          </div>
        </div>
        <p className={styles.note}>{data.note}</p>
      </div>
    </section>
  );
}
