import { FinanceCardMark, type FinanceMark } from "../../../src/components/FinanceCardVisual";
import type { GlobalPanelContextMetric, GlobalPanelMetric } from "../../../src/data/globalCountryPanelTypes";

export const indicatorMarks = {
  gdp: "volume",
  gdpLocal: "capital",
  gdpGrowth: "growth",
  population: "world",
  inflation: "pips",
  unemployment: "risk",
  taxShare: "capital",
  interestLocal: "time",
  centralDebt: "balance",
} satisfies Record<GlobalPanelMetric, FinanceMark>;

export const contextMarks = {
  life: "time",
  lifeFemale: "time",
  lifeMale: "time",
  sanitation: "liquidity",
  healthShare: "risk",
  gdpPerCapita: "capital",
  exportsShare: "world",
  importsShare: "liquidity",
} satisfies Record<GlobalPanelContextMetric, FinanceMark>;

export function GlobalPanelMark({ kind, compact = false }: { kind: FinanceMark; compact?: boolean }) {
  return <FinanceCardMark kind={kind} className={compact ? "global-panel-mark global-panel-mark-compact" : "global-panel-mark"} />;
}
