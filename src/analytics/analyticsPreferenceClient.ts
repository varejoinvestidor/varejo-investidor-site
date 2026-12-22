import { CONSENT_VERSION } from "./measurementProtocol";
import {
  getChoice, optedInVisit, setChoice, synchronizeChoice,
  type ChoiceStore, type PrivacySignals,
} from "./analyticsPreference";

export const CHOICE_CHANGED_EVENT = "vi:analytics-choice-changed";
let acceptedUntil = 0;
let checkPending: Promise<boolean> | null = null;
let generation = 0;
let legacyCleanupDone = false;

function storage(name: "localStorage" | "sessionStorage"): ChoiceStore | null {
  try { return window[name]; } catch { return null; }
}
export function browserSignals(): PrivacySignals {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const w = window as Window & { doNotTrack?: string };
  return { globalPrivacyControl: n.globalPrivacyControl === true, doNotTrack: [n.doNotTrack, n.msDoNotTrack, w.doNotTrack] };
}
function choiceContext() {
  return { choiceStorage:storage("localStorage"), tabStorage:storage("sessionStorage"),
    policyVersion:CONSENT_VERSION, signals:browserSignals() };
}
export function readBrowserChoice() {
  // Remove legacy analytics identifiers/cooldowns once per document; never import them.
  if (!legacyCleanupDone) {
    legacyCleanupDone = true;
    try { localStorage.removeItem("vi_analytics_sid"); } catch {}
    try {
      sessionStorage.removeItem("vi_analytics_last_click");
      sessionStorage.removeItem("vi_article_last_view_v1");
    } catch {}
  }
  return synchronizeChoice(choiceContext());
}

function invalidate() { acceptedUntil = 0; generation += 1; checkPending = null; }
export function clearApprovalCache() { invalidate(); }
export async function checkApprovedServerConsent(): Promise<boolean> {
  if (!getChoice(choiceContext()).optedIn) return false;
  if (Date.now() < acceptedUntil) return true;
  if (checkPending) return checkPending;
  const startedGeneration = generation;
  const pending = fetch("/api/analytics/preference", { credentials:"same-origin", cache:"no-store", referrerPolicy:"no-referrer" })
    .then(async res => res.ok && (await res.json()).allowed === true)
    .catch(() => false)
    .then(allowed => {
      if (startedGeneration !== generation) return false;
      if (allowed) acceptedUntil = Date.now() + 60_000;
      return allowed;
    }).finally(() => { if (checkPending === pending) checkPending = null; });
  checkPending = pending;
  return pending;
}
function postChoice(choice: "allow"|"deny") {
  return fetch("/api/analytics/preference", {
    method:"POST", credentials:"same-origin", cache:"no-store", referrerPolicy:"no-referrer", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ choice }),
  });
}
export async function chooseBrowserAnalytics(choice: "allow" | "deny") {
  invalidate();
  if (choice === "deny") {
    const local = setChoice({ ...choiceContext(), choice });
    window.dispatchEvent(new Event(CHOICE_CHANGED_EVENT));
    try {
      const response = await postChoice("deny");
      return response.ok ? local : { state:"unavailable" as const, optedIn:false };
    } catch { return { state:"unavailable" as const, optedIn:false }; }
  }
  if (readBrowserChoice().state === "blocked") return { state:"blocked" as const, optedIn:false };
  const requestedGeneration = generation;
  try {
    const response = await postChoice("allow");
    if (response.status === 403) return { state:"blocked" as const, optedIn:false };
    if (!response.ok || (await response.json()).allowed !== true || requestedGeneration !== generation) {
      return { state:"unavailable" as const, optedIn:false };
    }
    const local = setChoice({ ...choiceContext(), choice });
    if (!local.optedIn) {
      try { await postChoice("deny"); } catch { /* local opt-in is closed */ }
      return local;
    }
    acceptedUntil = Date.now() + 60_000;
    window.dispatchEvent(new Event(CHOICE_CHANGED_EVENT));
    return local;
  } catch {
    return { state:"unavailable" as const, optedIn:false };
  }
}
export function browserVisit() {
  const c = choiceContext();
  return optedInVisit({
    choiceStorage:c.choiceStorage, tabStorage:c.tabStorage, policyVersion:CONSENT_VERSION,
    readSignals:browserSignals, verifyApprovedServerConsent:checkApprovedServerConsent,
    now:Date.now, randomUUID:() => crypto.randomUUID(),
  });
}

