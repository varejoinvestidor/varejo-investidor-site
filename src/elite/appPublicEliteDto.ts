import { ELITE_SOURCE_REFRESH_SECONDS, type ElitePublicData } from "./publicEliteSnapshot";
import type { HubOperation } from "./mapToHub";

export const APP_ELITE_CLOSED_LIMIT = 20;
export const APP_ELITE_ACTIVE_LIMIT = 20;

function ordinal(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
}

function price(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

function permittedRows(rows: readonly HubOperation[], status: HubOperation["status"], limit: number) {
  return rows.filter((row) => row.status === status &&
      (row.signalTier === "free" || row.signalTier === "elite") &&
      (row.direction === "Compra" || row.direction === "Venda") &&
      typeof row.asset === "string" && /^[\p{L}\dÀ-ÿ][\p{L}\p{N} ._/$%&+()=-]{0,31}$/u.test(row.asset))
    .sort((a, b) => (ordinal(b.signalNumber) ?? 0) - (ordinal(a.signalNumber) ?? 0))
    .slice(0, limit);
}

function operationIdentity(row: HubOperation) {
  return {
    signalNumber: ordinal(row.signalNumber),
    asset: row.asset,
    direction: row.direction === "Compra" ? "buy" as const : "sell" as const,
    tier: row.signalTier,
    // Hub date is a month label, not a verified timestamp of the trade.
    tradedOn: null,
  };
}

export function appPublicEliteDto(data: ElitePublicData) {
  const canShowActive = data.source.state === "current" && Array.isArray(data.activeOperations);
  const active = canShowActive
    ? permittedRows(data.activeOperations!, "active", APP_ELITE_ACTIVE_LIMIT).map((row) => {
        const identity = operationIdentity(row);
        if (row.signalTier !== "free") return identity;
        const entryPrice = price(row.entryPrice);
        const takePrice = price(row.takePrice);
        const stopPrice = price(row.stopPrice);
        return {
          ...identity,
          ...(entryPrice === undefined ? {} : { entryPrice }),
          ...(takePrice === undefined ? {} : { takePrice }),
          ...(stopPrice === undefined ? {} : { stopPrice }),
        };
      })
    : null;
  const closed = data.source.state === "unavailable" ? null
    : permittedRows(data.completedOperations, "closed", APP_ELITE_CLOSED_LIMIT).map((row) => ({
        ...operationIdentity(row),
        resultPips: typeof row.pips === "number" && Number.isFinite(row.pips) ? row.pips : null,
      }));
  const latestOfficialSignalNumber = data.source.state === "current" || data.source.state === "snapshot"
    ? ordinal(data.latestOfficialSignalNumber) : null;
  return { version: 1 as const, latestOfficialSignalNumber, active, closed };
}

/** App video/operation payload must never outlive the verified active snapshot. */
export function appEliteCacheSeconds(source: ElitePublicData["source"], now = Date.now()): number {
  if (source.state !== "current") return 0;
  const age = now - Date.parse(source.confirmedAt);
  if (!Number.isFinite(age) || age < 0) return 0;
  return Math.max(0, Math.floor((ELITE_SOURCE_REFRESH_SECONDS * 1000 - age) / 1000));
}
