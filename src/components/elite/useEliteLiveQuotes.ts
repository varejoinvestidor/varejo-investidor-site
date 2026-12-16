"use client";

import { useEffect, useMemo, useState } from "react";
import { ELITE_LIVE_MAX_AGE_MS } from "../../elite/publicEliteSnapshot";
import { canonicalEliteAsset } from "../../elite/pipAsset";
import { formatPipsLabel, pipsBetween } from "../../elite/pips";
import type { EliteOperationCardModel } from "./EliteOperationCard";

const POLL_MS = 20_000;

export function useEliteLiveQuotes(assets: string[], enabled: boolean, confirmedAt: string | null) {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const key = useMemo(() => assets.map((a) => canonicalEliteAsset(a)).sort().join(","), [assets]);

  useEffect(() => {
    const expiresAt = confirmedAt ? Date.parse(confirmedAt) + ELITE_LIVE_MAX_AGE_MS : 0;
    if (!enabled || !key || !Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
      setPrices({});
      setUpdatedAt(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const stillCurrent = () => !controller.signal.aborted && Date.now() < expiresAt;

    async function load() {
      if (!stillCurrent()) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/elite/live-quotes?assets=${encodeURIComponent(key)}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { prices?: Record<string, number>; updatedAt?: string };
        if (!stillCurrent()) return;
        setPrices(data.prices ?? {});
        setUpdatedAt(data.updatedAt ?? null);
      } catch {
        /* Keep last confirmed quote only while its source snapshot is current. */
      } finally {
        if (stillCurrent()) setLoading(false);
      }
    }

    void load();
    const interval = window.setInterval(load, POLL_MS);
    const expiry = window.setTimeout(() => {
      controller.abort();
      window.clearInterval(interval);
      setPrices({});
      setUpdatedAt(null);
      setLoading(false);
    }, Math.max(0, expiresAt - Date.now()));
    return () => {
      controller.abort();
      window.clearInterval(interval);
      window.clearTimeout(expiry);
    };
  }, [enabled, key, confirmedAt]);

  return { prices, updatedAt, loading };
}

export function applyLivePipsToActiveOperations<T extends EliteOperationCardModel>(
  operations: T[],
  prices: Record<string, number>,
): T[] {
  return operations.map((op) => {
    const entry = op.entryPrice;
    if (entry == null || !Number.isFinite(entry)) return op;
    const assetKey = canonicalEliteAsset(op.asset);
    const mid = prices[assetKey];
    if (mid == null || !Number.isFinite(mid)) return op;
    const pips = pipsBetween(op.asset, op.direction, entry, mid);
    const priceMove = op.direction === "Compra" ? mid - entry : entry - mid;
    return {
      ...op,
      pips,
      result: formatPipsLabel(pips),
      liveMidPrice: mid,
      livePriceMove: priceMove,
    };
  });
}
