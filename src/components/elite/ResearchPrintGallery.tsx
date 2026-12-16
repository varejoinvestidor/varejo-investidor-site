"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./ResearchPrintGallery.module.css";

const prints = [
  { code: "01", width: 1179, height: 2149 },
  { code: "02", width: 1179, height: 2164 },
  { code: "03", width: 1179, height: 2143 },
] as const;

const labels: Record<string, [string, string, string]> = {
  pt: ["Registro", "Ampliar print", "Fechar"],
  en: ["Screenshot", "Enlarge screenshot", "Close"],
  es: ["Captura", "Ampliar captura", "Cerrar"],
  fr: ["Capture", "Agrandir la capture", "Fermer"],
  de: ["Screenshot", "Screenshot vergrößern", "Schließen"],
  it: ["Schermata", "Ingrandisci schermata", "Chiudi"],
  hi: ["स्क्रीनशॉट", "स्क्रीनशॉट बड़ा करें", "बंद करें"],
  ar: ["لقطة شاشة", "تكبير اللقطة", "إغلاق"],
};

export function ResearchPrintGallery({ locale }: { locale: string }) {
  const [record, enlarge, close] = labels[locale] ?? labels.en;
  const [current, setCurrent] = useState(0);
  const [enlarged, setEnlarged] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  return (
    <div className={styles.gallery} data-research-print-gallery>
      <div className={styles.selector} role="group" aria-label={record}>
        {prints.map(({ code }, index) => (
          <button type="button" key={code} aria-pressed={current === index}
            aria-controls={`research-print-${code}`} onClick={() => setCurrent(index)}>
            {record} {code}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {prints.map(({ code, width, height }, index) => (
          <figure key={code} id={`research-print-${code}`} data-current={current === index}
            className={styles.record}>
            <figcaption className={styles.caption}>
              <span>{record} {code}</span>
              <span>WhatsApp</span>
            </figcaption>
            <button type="button" className={styles.preview} aria-label={`${enlarge} ${code}`}
              aria-haspopup="dialog"
              onClick={(event) => {
                opener.current = event.currentTarget;
                setEnlarged(index);
                dialog.current?.showModal();
              }}>
              <Image unoptimized loading="lazy" src={`/signals/previews/whatsapp-${code}.webp`}
                width={width} height={height} alt={`WhatsApp · ${record} ${code}`} />
              <span className={styles.action}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M14 5h5v5m0-5-6 6M10 19H5v-5m0 5 6-6" />
                </svg>
                {enlarge}
              </span>
            </button>
          </figure>
        ))}
      </div>

      <dialog ref={dialog} className={styles.popover} aria-label={enlarge} onClose={() => {
        setEnlarged(null);
        opener.current?.focus();
      }} onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className={styles.dialogContent}>
          <div className={styles.dialogBar}>
            <span>{enlarged !== null ? `${record} ${prints[enlarged].code} · WhatsApp` : "WhatsApp"}</span>
            <button autoFocus type="button" onClick={() => dialog.current?.close()}>{close} <span aria-hidden="true">×</span></button>
          </div>
          {enlarged !== null ? (
            <Image unoptimized src={`/signals/whatsapp-print-${prints[enlarged].code}.jpg`}
              width={prints[enlarged].width} height={prints[enlarged].height}
              alt={`WhatsApp · ${record} ${prints[enlarged].code}`} />
          ) : null}
        </div>
      </dialog>
    </div>
  );
}
