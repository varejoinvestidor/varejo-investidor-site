"use client";

import { useEffect, useState } from "react";
import { publicRecoveryPath } from "./publicRecoveryPath";
import styles from "./PublicErrorPanel.module.css";

const waitMs = 9_000;

export function RecoveryRedirect({ href, language, enabled = true }: {
  href: string;
  language: "pt" | "en";
  enabled?: boolean;
}) {
  const [stay, setStay] = useState(false);
  useEffect(() => {
    const currentPath = window.location.pathname;
    if (stay || !enabled || !publicRecoveryPath(currentPath).canRecover) return;
    const id = window.setTimeout(() => {
      // Recheck the current location before leaving, even if navigation occurred during the wait.
      if (window.location.pathname === currentPath && currentPath !== href) {
        window.location.replace(href);
      }
    }, waitMs);
    return () => window.clearTimeout(id);
  }, [enabled, href, stay]);

  if (!enabled) return null;
  return (
    <div className={styles.redirect}>
      <p role="status">
        {language === "pt"
          ? stay ? "Redirecionamento cancelado." : "Vamos levar você à página inicial em alguns segundos."
          : stay ? "Redirect canceled." : "We’ll take you to the homepage in a few seconds."}
      </p>
      {!stay ? (
        <button className={styles.secondary} type="button" onClick={() => setStay(true)}>
          {language === "pt" ? "Ficar nesta página" : "Stay on this page"}
        </button>
      ) : null}
    </div>
  );
}
