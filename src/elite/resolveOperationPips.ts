import { computeSignalPips, formatPipsLabel, isEliteBtcUsd } from "./pips";
import type { EliteOperationRow } from "./types";

export type ResolvedOperationPips = {
  pips: number;
  label: string;
};

/** Explicit non-pip results retain their original unit and sign. */
export function parseSeparateResult(label: string): { value: number; unit: "points" | "price_delta" } | null {
  const match = label.trim().match(/^([+−-]?\d[\d.,]*)\s+(pontos|variação de preço)$/i);
  if (!match) return null;
  const raw = match[1]!.replace("−", "-");
  const number = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(number)) return null;
  const value = Number(number);
  return Number.isFinite(value) ? { value, unit: match[2]!.toLowerCase() === "pontos" ? "points" : "price_delta" } : null;
}

export type ManualResultUnit = "pips" | "points" | "price_delta";
export function formatManualResult(value: number, unit: ManualResultUnit): string {
  if (unit === "pips") return formatPipsLabel(value);
  const number = value.toLocaleString("pt-BR", { useGrouping: false, maximumFractionDigits: 12 });
  return `${value >= 0 ? "+" : ""}${number} ${unit === "points" ? "pontos" : "variação de preço"}`;
}

/** Outcome sign is independent of whether the position is measured in pips. */
export function outcomeValue(pips: number, label: string): number {
  return parseSeparateResult(label)?.value ?? pips;
}

export function operationOutcomeValue(row: EliteOperationRow): number {
  if (row.status !== "closed") return 0;
  const result = resolveOperationPips(row);
  return outcomeValue(result.pips, result.label);
}

/** Mantém ajustes manuais e resultados de BTC/USD já gravados; recalcula os demais. */
export function resolveOperationPips(row: EliteOperationRow): ResolvedOperationPips {
  if (row.status === "active") {
    return { pips: 0, label: row.result_label?.trim() || "Em andamento" };
  }

  const storedLabel = row.result_label?.trim() || "";
  // A broker position expressed in points or price variation must never
  // enter a pip chart, even if an older writer set the numeric pip field.
  if (parseSeparateResult(storedLabel)) return { pips: 0, label: storedLabel };

  const manual =
    row.close_outcome === "manual" &&
    Number.isFinite(row.result_pips);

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
