"use client";

import { useEffect, useState } from "react";
import EliteReportHub from "./EliteReportHub";
import type { Locale } from "../i18n";
import {
  eliteSourceAt,
  type ElitePublicData,
} from "../elite/publicEliteSnapshot";

export function EliteHistoryPanel({ locale, initialData }: { locale: Locale; initialData: ElitePublicData }) {
  const [data, setData] = useState(initialData);
  useEffect(() => {
    const controller = new AbortController();
    const markUnavailable = () => {
      setData((previous) => {
        if (!previous) return initialData;
        if (!previous.source.confirmedAt) return previous;
        const source = eliteSourceAt(previous.source.confirmedAt, Date.now());
        return source.state === "archive"
          ? initialData
          : { ...previous, source: { state: "snapshot", confirmedAt: previous.source.confirmedAt } };
      });
    };
    let inFlight = false;
    let lastAttempt = 0;
    async function refresh() {
      if (document.hidden || inFlight || Date.now() - lastAttempt < 55_000) return;
      inFlight = true;
      lastAttempt = Date.now();
      try {
        const response = await fetch("/api/elite/history/summary", { signal: controller.signal });
        if (!response.ok) throw new Error("Elite history unavailable");
        const payload: ElitePublicData = await response.json();
        if (!payload?.source || !Array.isArray(payload.monthly) || !Array.isArray(payload.completedOperations)) {
          throw new Error("Invalid Elite history");
        }
        if (!controller.signal.aborted) setData(payload.source.state === "archive" ? initialData : payload);
      } catch {
        if (!controller.signal.aborted) markUnavailable();
      } finally {
        inFlight = false;
      }
    }
    void refresh();
    const timer = setInterval(refresh, 5 * 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [initialData]);
  return <EliteReportHub key={locale} initialLocale={locale} hubData={data} historyOnly />;
}
