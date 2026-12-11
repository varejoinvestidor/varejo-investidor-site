"use client";

import { useEffect } from "react";
import { isPublisherArticleId, isRecentArticleView } from "../../publisher/public/articleViewPolicy";

const storageKey = "vi_article_last_view_v1";
let lastView: { id: string; at: number } | null = null;

/** Server/ISR renders and Next link prefetches are not reader views. */
export function PublisherArticleViewCounter({ id }: { id: string }) {
  useEffect(() => {
    if (!isPublisherArticleId(id)) return;
    let sent = false;
    const maybeRecord = () => {
      if (sent || document.visibilityState !== "visible" || (document as Document & { prerendering?: boolean }).prerendering) return;
      const now = Date.now();
      if (lastView?.id === id && isRecentArticleView(lastView.at, now)) { sent = true; return; }
      try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? "null") as typeof lastView;
        if (stored?.id === id && isRecentArticleView(stored.at, now)) { sent = true; return; }
      } catch { /* Storage unavailable; in-memory deduplication still applies. */ }
      sent = true;
      const visit = { id, at: now };
      lastView = visit;
      try { sessionStorage.setItem(storageKey, JSON.stringify(visit)); } catch { /* Storage optional. */ }
      void fetch("/api/artigos/view", {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: id,
        keepalive: true,
      }).then(response => {
        // Explicit HTTP failure means the view did not complete; release this one cooldown.
        if (!response.ok && lastView === visit) {
          lastView = null;
          try { if (sessionStorage.getItem(storageKey) === JSON.stringify(visit)) sessionStorage.removeItem(storageKey); } catch {}
        }
      }).catch(() => { /* Network errors can occur after the RPC, so don't replay writes. */ });
    };
    maybeRecord();
    document.addEventListener("visibilitychange", maybeRecord);
    document.addEventListener("prerenderingchange", maybeRecord);
    return () => {
      document.removeEventListener("visibilitychange", maybeRecord);
      document.removeEventListener("prerenderingchange", maybeRecord);
    };
  }, [id]);
  return null;
}
