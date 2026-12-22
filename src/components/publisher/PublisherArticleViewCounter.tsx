"use client";

import { useEffect } from "react";
import {
  CHOICE_CHANGED_EVENT, checkApprovedServerConsent, readBrowserChoice,
} from "../../analytics/analyticsPreferenceClient";
import { isChoiceStorageEvent } from "../../analytics/analyticsPreference";
import { CONSENT_VERSION } from "../../analytics/measurementProtocol";
import { isPublisherArticleId, isRecentArticleView } from "../../publisher/public/articleViewPolicy";

let lastView: { id: string; at: number } | null = null;

export function PublisherArticleViewCounter({ id }: { id: string }) {
  useEffect(() => {
    if (!isPublisherArticleId(id)) return;
    let sent = false;
    let active = true;
    let pending = false;
    const maybeRecord = async () => {
      if (!readBrowserChoice().optedIn) { lastView = null; return; }
      if (sent || pending || document.visibilityState !== "visible" ||
        (document as Document & { prerendering?: boolean }).prerendering) return;
      pending = true;
      try {
        if (!(await checkApprovedServerConsent()) || !active || !readBrowserChoice().optedIn ||
          document.visibilityState !== "visible") return;
        const now = Date.now();
        if (lastView?.id === id && isRecentArticleView(lastView.at, now)) { sent = true; return; }
        sent = true;
        const visit = { id, at: now };
        lastView = visit;
        const response = await fetch("/api/analytics/article-view", {
          method: "POST", credentials: "same-origin", referrerPolicy:"no-referrer",
          headers: { "Content-Type": "text/plain;charset=UTF-8", "X-VI-Measurement": CONSENT_VERSION },
          body: id, keepalive: true,
        });
        if (!response.ok && lastView === visit) lastView = null;
      } catch { /* An ambiguous network failure might already have written; no replay. */ }
      finally { pending = false; }
    };
    const storageChanged = (event: StorageEvent) => { if (isChoiceStorageEvent(event.key)) void maybeRecord(); };
    void maybeRecord();
    window.addEventListener(CHOICE_CHANGED_EVENT, maybeRecord);
    window.addEventListener("storage", storageChanged);
    document.addEventListener("visibilitychange", maybeRecord);
    document.addEventListener("prerenderingchange", maybeRecord);
    return () => {
      active = false;
      window.removeEventListener(CHOICE_CHANGED_EVENT, maybeRecord);
      window.removeEventListener("storage", storageChanged);
      document.removeEventListener("visibilitychange", maybeRecord);
      document.removeEventListener("prerenderingchange", maybeRecord);
    };
  }, [id]);
  return null;
}
