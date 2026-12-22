import { nextVisit, VISIT_STORAGE_KEY } from "./visitPreparation";

const CHOICE_KEY = "vi_analytics_choice";
const VALID_VERSION = /^[a-z0-9][a-z0-9._-]{0,38}$/;
const runtimeDenials = new WeakSet<object>();

export type Choice = "unset" | "allow" | "deny";
export type ChoiceStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type PrivacySignals = {
  globalPrivacyControl?: boolean;
  doNotTrack?: ReadonlyArray<string | null | undefined>;
};

function locked(s: PrivacySignals): boolean {
  return s.globalPrivacyControl === true || (s.doNotTrack ?? []).some(
    (v) => typeof v === "string" && /^(1|yes)$/i.test(v.trim()),
  );
}
function clearVisit(store: ChoiceStore | null) {
  try { store?.removeItem(VISIT_STORAGE_KEY); } catch { /* caller still cannot track */ }
}

export function getChoice(input: { choiceStorage: ChoiceStore | null; policyVersion: string; signals: PrivacySignals }) {
  const { choiceStorage, policyVersion, signals } = input;
  if (locked(signals)) return { state: "blocked" as const, optedIn: false };
  if (!choiceStorage || !VALID_VERSION.test(policyVersion)) return { state: "unavailable" as const, optedIn: false };
  if (runtimeDenials.has(choiceStorage)) return { state: "deny" as const, optedIn: false };
  try {
    const value = choiceStorage.getItem(CHOICE_KEY);
    if (value === policyVersion + ":allow") return { state: "allow" as const, optedIn: true };
    if (value === policyVersion + ":deny") return { state: "deny" as const, optedIn: false };
    return { state: "unset" as const, optedIn: false };
  } catch {
    return { state: "unavailable" as const, optedIn: false };
  }
}

export function setChoice(input: {
  choiceStorage: ChoiceStore | null; tabStorage: ChoiceStore | null;
  policyVersion: string; signals: PrivacySignals; choice: Exclude<Choice, "unset">;
}) {
  const { choice, choiceStorage, tabStorage, policyVersion, signals } = input;
  if (locked(signals) || choice === "deny") clearVisit(tabStorage);
  if (!choiceStorage || !VALID_VERSION.test(policyVersion)) return { state: "unavailable" as const, optedIn: false };
  if (choice === "allow" && locked(signals)) return { state: "blocked" as const, optedIn: false };
  if (choice !== "allow" && choice !== "deny") return { state: "unavailable" as const, optedIn: false };
  if (choice === "deny") runtimeDenials.add(choiceStorage);
  try {
    // Persists only policy version + decision; not a cookie, identifier, timestamp, or contact.
    choiceStorage.setItem(CHOICE_KEY, policyVersion + ":" + choice);
    if (choiceStorage.getItem(CHOICE_KEY) !== policyVersion + ":" + choice) throw Error("Preference not available");
    if (choice === "allow") runtimeDenials.delete(choiceStorage);
  } catch {
    runtimeDenials.add(choiceStorage);
    clearVisit(tabStorage);
    // Remove stale approval if the storage can still be cleared.
    try { choiceStorage.removeItem(CHOICE_KEY); } catch { /* report failure to the user */ }
    return { state: "unavailable" as const, optedIn: false };
  }
  return getChoice(input);
}

export function revokeChoice(input: {
  choiceStorage: ChoiceStore | null; tabStorage: ChoiceStore | null; policyVersion: string; signals: PrivacySignals;
}) {
  return setChoice({ ...input, choice: "deny" });
}

export function synchronizeChoice(input: {
  choiceStorage: ChoiceStore | null; tabStorage: ChoiceStore | null; policyVersion: string; signals: PrivacySignals;
}) {
  const snapshot = getChoice(input);
  if (snapshot.state === "blocked" && input.choiceStorage) {
    runtimeDenials.add(input.choiceStorage);
    try { input.choiceStorage.removeItem(CHOICE_KEY); } catch { /* document latch still applies */ }
  }
  if (!snapshot.optedIn) clearVisit(input.tabStorage);
  return snapshot;
}

export function isChoiceStorageEvent(key: string | null): boolean {
  return key === null || key === CHOICE_KEY;
}

/** Prototype adapter, never imported by the live collector. No default server gate and no fetch. */
export async function optedInVisit(input: {
  choiceStorage: ChoiceStore | null;
  tabStorage: ChoiceStore | null;
  policyVersion: string;
  readSignals: () => PrivacySignals;
  // Future caller uses a non-cacheable server validation for same-origin consent + current policy.
  // This callback cannot be driven by a client-supplied Boolean or a runtime rollout flag.
  verifyApprovedServerConsent?: (policyVersion: string) => Promise<boolean>;
  now: () => number;
  randomUUID: () => string;
}) {
  const rescan = () => synchronizeChoice({ ...input, signals: input.readSignals() });
  if (!rescan().optedIn || !input.verifyApprovedServerConsent) {
    clearVisit(input.tabStorage);
    return null;
  }
  let verified = false;
  try { verified = (await input.verifyApprovedServerConsent(input.policyVersion)) === true; } catch { /* fail closed */ }
  // Respect preference changes or newly enabled browser controls during a validation race.
  if (!verified || !rescan().optedIn) {
    clearVisit(input.tabStorage);
    return null;
  }
  const signals = input.readSignals();
  if (locked(signals)) {
    clearVisit(input.tabStorage);
    return null;
  }
  return nextVisit({
    privacy: { analyticsOptIn: true },
    storage: input.tabStorage,
    now: input.now(),
    newUUID: input.randomUUID,
  });
}

