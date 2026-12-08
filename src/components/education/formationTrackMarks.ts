import type { FormationTrackId } from "../../data/formationPricing";
import type { FinanceMark } from "../FinanceCardVisual";

/** Identifies the subject, not a promise of performance or a level score. */
export const formationTrackMarks = {
  formiga: "capital",
  lobo: "pips",
  harpia: "world",
} as const satisfies Record<FormationTrackId, FinanceMark>;
