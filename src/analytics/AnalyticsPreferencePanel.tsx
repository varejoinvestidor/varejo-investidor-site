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
  const [hydrated,setHydrated] = useState(false);
  const descId = useId();
  const {lang,dir,strings} = preferenceCopy(locale);
  const [heading, body, allow, decline, enabled, denied, blocked, unavailable] = strings;
  const [noticeTitle,notice] = ANALYTICS_NOTICE[lang];
  const statusText = state === "allow" ? enabled : state === "deny" ? denied :
    state === "blocked" ? blocked : state === "unavailable" ? unavailable : "";

  useEffect(() => {
    if (!publicPage) return;
    function refresh() { setState(readBrowserChoice().state); setHydrated(true); }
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
    <>
    {hydrated && (state === "unset" || state === "unavailable") && (
      <aside data-vi-no-track lang={lang} dir={dir} aria-label={heading}
        className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-xl border border-neutral-400 bg-white p-3 text-sm text-neutral-950 shadow-lg  sm:bottom-5 sm:p-4"
        style={{ bottom: "max(12px, env(safe-area-inset-bottom))" }}>
        <p className="font-semibold leading-snug">{heading}</p>
        <p className="my-2 text-xs leading-relaxed">{body}</p>
        <div role="group" aria-label={heading} aria-busy={busy} className="grid grid-cols-2 gap-2">
          <button type="button" className={button+" min-h-[44px]"} disabled={busy} onClick={() => void save("allow")}>{allow}</button>
          <button type="button" className={button+" min-h-[44px]"} disabled={busy} onClick={() => void save("deny")}>{decline}</button>
        </div>
        <a href="#analytics-privacy" className="mt-2 inline-block text-xs underline">{noticeTitle}</a>
        {state === "unavailable" && <p role="status" className="mt-1 text-xs">{unavailable}</p>}
      </aside>
    )}
    <aside id="analytics-preferences" data-vi-no-track lang={lang} dir={dir} aria-label={heading}
      className="mx-auto my-6 max-w-xl px-4 text-sm">
      <details open={state === "unset" || state === "unavailable" ? true : undefined} className="rounded-md border border-current/25 p-4">
        <summary className="cursor-pointer font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          {heading}
        </summary>
        <p id={descId} className="my-3 leading-relaxed">{body}</p>
        <details id="analytics-privacy" className="my-3">
          <summary className="cursor-pointer underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            {noticeTitle}
          </summary>
          <p className="my-2 leading-relaxed">{notice}</p>
          <a href={OFFICIAL_SITE_SUPPORT} rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{ANALYTICS_CONTACT_LABEL[lang]}</a>
        </details>
        <div role="group" aria-label={heading} aria-describedby={descId} aria-busy={busy} className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={() => void save("allow")} disabled={busy||state==="blocked"}>{allow}</button>
          <button type="button" className={button} onClick={() => void save("deny")} disabled={busy}>{decline}</button>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 min-h-5">{statusText}</p>
      </details>
      <VideoPrivacyPreferences language={lang} />
    </aside>
    </>
  );
}
