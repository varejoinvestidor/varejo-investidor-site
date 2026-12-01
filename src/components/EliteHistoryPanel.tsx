"use client";

import { useEffect, useState, type ComponentProps } from "react";
import EliteReportHub from "./EliteReportHub";
import type { Locale } from "../i18n";

export function EliteHistoryPanel({ locale }: { locale: Locale }) {
  const [data, setData] = useState<ComponentProps<typeof EliteReportHub>["hubData"]>();
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/elite/history", { signal: controller.signal });
        if (response.ok) setData(await response.json());
      } catch { /* Retain the existing public history when the network is unavailable. */ }
    }
    void refresh();
    const timer = setInterval(refresh, 60000);
    return () => { controller.abort(); clearInterval(timer); };
  }, []);
  return <EliteReportHub key={locale} initialLocale={locale} hubData={data} historyOnly />;
}
