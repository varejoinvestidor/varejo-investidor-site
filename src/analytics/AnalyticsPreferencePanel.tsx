"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { chooseBrowserAnalytics, readBrowserChoice, CHOICE_CHANGED_EVENT } from "./analyticsPreferenceClient";
import { isChoiceStorageEvent } from "./analyticsPreference";
import { preferenceCopy } from "./analyticsPreferenceCopy";
import { ANALYTICS_CONTACT_LABEL, ANALYTICS_NOTICE, OFFICIAL_SITE_SUPPORT } from "./analyticsPrivacyNotice";
import { VideoPrivacyPreferences } from "./VideoPrivacyPreferences";
import { measurementPath } from "./measurementProtocol";

type Status = "unset" | "allow" | "deny" | "blocked" | "unavailable";
const button = "rounded-md border border-current px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60";

export function AnalyticsPreferencePanel({ locale }: {locale:string}) {
  const pathname = usePathname();
  const publicPage = Boolean(pathname && measurementPath(pathname));
  const [state, setState] = useState<Status>("unset");
  const [busy,setBusy] = useState(false);
  const descId = useId();
  const {lang,dir,strings} = preferenceCopy(locale);
  const [heading, body, allow, decline, enabled, denied, blocked, unavailable] = strings;
  const [noticeTitle,notice] = ANALYTICS_NOTICE[lang];
  const statusText = state === "allow" ? enabled : state === "deny" ? denied :
    state === "blocked" ? blocked : state === "unavailable" ? unavailable : "";

  useEffect(() => {
    if (!publicPage) return;
    function refresh() { setState(readBrowserChoice().state); }
    function onStorage(e:StorageEvent) { if (isChoiceStorageEvent(e.key)) refresh(); }
    refresh();
    window.addEventListener("storage",onStorage);
    window.addEventListener("focus",refresh);
    window.addEventListener(CHOICE_CHANGED_EVENT,refresh);
    document.addEventListener("visibilitychange",refresh);
    return () => {
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("focus",refresh);
      window.removeEventListener(CHOICE_CHANGED_EVENT,refresh);
      document.removeEventListener("visibilitychange",refresh);
    };
  },[publicPage]);
  async function save(choice:"allow"|"deny") {
    if (busy) return;
    setBusy(true);
    try { setState((await chooseBrowserAnalytics(choice)).state); }
    finally { setBusy(false); }
  }
  if (!publicPage) return null;
  return (
    <aside id="analytics-preferences" data-vi-no-track lang={lang} dir={dir} aria-label={noticeTitle}
      className="mx-auto max-w-7xl px-5 pb-28 pt-2 text-start text-xs sm:px-8 sm:pb-4">
      {/* This footer disclosure is voluntary and never expands automatically. */}
      <details className="w-full max-w-xl">
        <summary className="inline-block cursor-pointer py-2 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          {noticeTitle}
        </summary>
        <div className="pb-2 pt-1 text-sm">
          <h2 className="font-semibold">{heading}</h2>
          <p id={descId} className="my-3 leading-relaxed">{body}</p>
          <p id="analytics-privacy" className="my-2 leading-relaxed">{notice}</p>
          <a href={OFFICIAL_SITE_SUPPORT} rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{ANALYTICS_CONTACT_LABEL[lang]}</a>
          <div role="group" aria-label={heading} aria-describedby={descId} aria-busy={busy} className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={button+" min-h-[44px]"} onClick={() => void save("allow")} disabled={busy||state==="blocked"}>{allow}</button>
            <button type="button" className={button+" min-h-[44px]"} onClick={() => void save("deny")} disabled={busy}>{decline}</button>
          </div>
          <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 min-h-5">{statusText}</p>
          <VideoPrivacyPreferences language={lang} />
        </div>
      </details>
    </aside>
  );
}
