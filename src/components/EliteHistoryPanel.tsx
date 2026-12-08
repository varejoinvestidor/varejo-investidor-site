"use client";

import { useEffect, useState } from "react";
import EliteReportHub from "./EliteReportHub";
import type { Locale } from "../i18n";
import {
  ELITE_SOURCE_REFRESH_SECONDS,
  eliteHistoryPayload,
  eliteSourceAt,
  type ElitePublicData,
} from "../elite/publicEliteSnapshot";

export function EliteHistoryPanel({ locale }: { locale: Locale }) {
  const [data, setData] = useState<ElitePublicData>();
  useEffect(() => {
    const controller = new AbortController();
    const markUnavailable = () => {
      setData((previous) => {
        if (!previous) return undefined;
        if (!previous.source.confirmedAt) return previous;
        const source = eliteSourceAt(previous.source.confirmedAt, Date.now());
        return source.state === "archive"
          ? undefined
          : { ...eliteHistoryPayload(previous), source: { state: "snapshot", confirmedAt: previous.source.confirmedAt } };
      });
    };
    async function refresh() {
      try {
        const response = await fetch("/api/elite/history", { signal: controller.signal });
        if (!response.ok) throw new Error("Elite history unavailable");
        const payload: ElitePublicData = await response.json();
        if (!payload?.source || !Array.isArray(payload.monthly) || !Array.isArray(payload.completedOperations)) {
          throw new Error("Invalid Elite history");
        }
        if (!controller.signal.aborted) setData(payload);
      } catch {
        if (!controller.signal.aborted) markUnavailable();
      }
    }
    void refresh();
    const timer = setInterval(refresh, ELITE_SOURCE_REFRESH_SECONDS * 1000);
    return () => { controller.abort(); clearInterval(timer); };
  }, []);
  return <EliteReportHub key={locale} initialLocale={locale} hubData={data} historyOnly />;
}
