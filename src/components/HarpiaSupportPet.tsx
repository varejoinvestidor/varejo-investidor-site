"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { INSTITUTIONAL_CHARACTER_ART } from "../data/institutionalCharacterArt";
import { isSupportedLocale, type SupportedLocale } from "../i18n/locales";
import styles from "./HarpiaSupportPet.module.css";

const dismissText: Record<SupportedLocale, string> = {
  pt: "Fechar atendimento da Harpia", en: "Dismiss Harpia support", es: "Cerrar asistencia de Harpia",
  fr: "Fermer l’assistance Harpia", de: "Harpia-Support schließen", it: "Chiudi supporto Harpia",
  ar: "إغلاق دعم هاربيا", fa: "بستن پشتیبانی هارپیا", hi: "हार्पिया सहायता बंद करें",
  ur: "ہارپیا سپورٹ بند کریں", bn: "হার্পিয়া সহায়তা বন্ধ করুন", tr: "Harpia desteğini kapat",
  ru: "Закрыть поддержку Harpia", id: "Tutup dukungan Harpia", vi: "Đóng hỗ trợ Harpia",
  th: "ปิดการช่วยเหลือ Harpia", tl: "Isara ang suporta ng Harpia", zh: "关闭 Harpia 客服",
  ja: "Harpia サポートを閉じる", ko: "Harpia 지원 닫기", pl: "Zamknij wsparcie Harpia",
  he: "סגירת התמיכה של Harpia",
};

const SESSION_KEY = "vi-harpia-support-dismissed";

type Props = {
  locale: string;
  support: { button: string; link: string };
  hidden?: boolean;
  onContact?: () => void;
};

export function HarpiaSupportPet({ locale, support, hidden = false, onContact }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const activeLocale = isSupportedLocale(locale) ? locale : "en";

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(SESSION_KEY) === "1");
    } catch { /* The close button still works when storage is disabled. */ }
  }, []);

  function dismiss() {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch { /* State remains effective for the current page. */ }
  }

  if (dismissed || hidden) return null;

  return (
    <div data-harpia-support className={styles.widget}>
      <a
        className={styles.action}
        href={support.link}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onContact}
      >
        <span className={styles.pet} aria-hidden="true">
          <Image {...INSTITUTIONAL_CHARACTER_ART.harpia} alt="" sizes="72px" className={styles.portrait} />
        </span>
        <span className={styles.copy}>
          <span className={styles.label}>{support.button}</span>
          <span className={styles.channel}>WhatsApp</span>
        </span>
      </a>
      <button
        className={styles.dismiss}
        type="button"
        aria-label={dismissText[activeLocale]}
        onClick={dismiss}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
