"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { installVisibleRefresh } from "./visibleRefresh";

const REFRESH_MS = 90_000;

/** Atualiza métricas do painel automaticamente (tráfego recente). */
export function ViAnalyticsLiveRefresh({ enabled = true }: { enabled?: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;
    return installVisibleRefresh(document, window, () => router.refresh(), REFRESH_MS);
  }, [enabled, router]);

  return null;
}
