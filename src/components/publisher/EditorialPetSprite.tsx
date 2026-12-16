"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./IchimokuCandleArticle.module.css";

export type EditorialPet = "harpia" | "lobo" | "formiga";
const petNames = {harpia:"da Harpia",lobo:"do Lobo",formiga:"da Formiga"} as const;

export function EditorialPetSprite({pet}:{pet:EditorialPet}) {
  const sprite = useRef<HTMLSpanElement>(null);
  const [canAnimate, setCanAnimate] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = sprite.current;
    const disclosure = node?.closest("details");
    if (!node || !disclosure || typeof IntersectionObserver !== "function") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let intersects = false;
    const sync = () => {
      setCanAnimate(!reduced.matches);
      setVisible(intersects && disclosure.open && document.visibilityState === "visible");
    };
    const observer = new IntersectionObserver(([entry]) => {
      intersects = Boolean(entry?.isIntersecting && entry.intersectionRatio > 0);
      sync();
    });
    observer.observe(node);
    disclosure.addEventListener("toggle", sync);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      disclosure.removeEventListener("toggle", sync);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return <>
    <span ref={sprite} className={styles.harpiaSprite} data-editorial-pet={pet} data-ichimoku-pet={pet==="harpia"?true:undefined}
      data-dancing={canAnimate && visible && !paused ? "true" : undefined} aria-hidden="true" />
    {canAnimate ? (
      <button type="button" className={styles.harpiaMotionControl} onClick={() => setPaused(value => !value)}>
        {`${paused ? "Retomar" : "Pausar"} animação ${petNames[pet]}`}
      </button>
    ) : null}
  </>;
}

export function EditorialPetTip({pet,heading,text}:{pet:EditorialPet;heading:string;text:string}) {
  return <details className={`${styles.fallback} ${styles.harpiaGuide}`} data-editorial-pet-tip={pet}>
    <summary>{heading}</summary>
    <div className={styles.harpiaGuideBody}>
      <EditorialPetSprite pet={pet} />
      <p>{text}</p>
    </div>
  </details>;
}
