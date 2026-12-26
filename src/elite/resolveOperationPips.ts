import { computeSignalPips, formatPipsLabel, isEliteBtcUsd } from "./pips";
import type { EliteOperationRow } from "./types";

export type ResolvedOperationPips = {
  pips: number;
  label: string;
};

/** Mantém ajustes manuais e resultados de BTC/USD já gravados; recalcula os demais. */
export function resolveOperationPips(row: EliteOperationRow): ResolvedOperationPips {
  if (row.status === "active") {
    return { pips: 0, label: row.result_label?.trim() || "Em andamento" };
  }

  const manual =
    row.close_outcome === "manual" &&
    row.result_pips !== null &&
    row.result_pips !== undefined &&
    !Number.isNaN(row.result_pips);

  if (manual) {
    const stored = row.result_label?.trim();
    // Manual numeric labels can have been rounded by older Admin versions.
    // Keep the accurately recorded number and retain historical nonnumeric labels.
    const label = !stored || /^[+\-−]?\d[\d., ]*\s*pips$/i.test(stored) ? formatPipsLabel(row.result_pips) : stored;
    return { pips: row.result_pips, label };
  }

  // Não reconverta resultados históricos de BTC/USD quando mudar a escala dos próximos cálculos.
  if (isEliteBtcUsd(row.asset) && Number.isFinite(row.result_pips)) {
    return { pips: row.result_pips, label: row.result_label?.trim() || formatPipsLabel(row.result_pips) };
  }

  const calc = computeSignalPips({
    asset: row.asset,
    direction: row.direction,
    status: row.status,
    entry: row.entry_price,
    take: row.take_price,
    stop: row.stop_price,
    closeOutcome: row.close_outcome ?? "take",
  });

  return {
    pips: calc.resultPips,
    label: calc.resultLabel || row.result_label,
  };
}
