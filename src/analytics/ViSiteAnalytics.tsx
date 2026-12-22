"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  browserVisit, readBrowserChoice, CHOICE_CHANGED_EVENT, clearApprovalCache,
} from "./analyticsPreferenceClient";
import { isChoiceStorageEvent } from "./analyticsPreference";
import { CONSENT_VERSION, measureAction, measurementPath, measurementLocale } from "./measurementProtocol";
import { readFirstTouchUtm, VISIT_IDLE_MS } from "./visitPreparation";

async function post(payload: object) {
  try {
    await fetch("/api/analytics/event",{
      method:"POST", credentials:"same-origin", keepalive:true, referrerPolicy:"no-referrer",
      headers:{"Content-Type":"application/json","X-VI-Measurement":CONSENT_VERSION}, body:JSON.stringify(payload),
    });
  } catch { /* no retries or legacy fallback */ }
}

export function ViSiteAnalytics() {
  const pathname = usePathname();
  const pageSeen = useRef<string | null>(null);
  const lastTouch = useRef(0);
  const lastAction = useRef<{key:string;at:number}|null>(null);
  useEffect(() => {
    const group = pathname ? measurementPath(pathname) : null;
    const locale = pathname ? measurementLocale(pathname) : null;
    if (!group || !locale || !pathname) { pageSeen.current = null; return; }
    let active = true;
    let reading = false;
    if (pageSeen.current !== pathname) pageSeen.current = null;
    function measurementPage(id:string,firstTouch:boolean) {
      let timezone: string|null = null;
      try { timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null; } catch { /* unknown */ }
      const utm = firstTouch ? readFirstTouchUtm(window.location.search) : {source:null,medium:null,campaign:null};
      pageSeen.current = pathname;
      lastTouch.current = Date.now();
      return post({ kind:"page_view", visitId:id, group, timezone,
        locale, source:utm.source, medium:utm.medium, campaign:utm.campaign });
    }

    async function page() {
      if (!active || reading || document.visibilityState !== "visible") return;
      if (!readBrowserChoice().optedIn) { pageSeen.current = null; return; }
      if (pageSeen.current === pathname && Date.now()-lastTouch.current < VISIT_IDLE_MS) return;
      reading = true;
      try {
        const v = await browserVisit();
        if (!v || !active || !readBrowserChoice().optedIn) return;
        await measurementPage(v.id,v.started);
      } finally { reading = false; }
    }
    async function action(event: MouseEvent) {
      if (!event.isTrusted || event.defaultPrevented || pageSeen.current !== pathname) return;
      const target = event.target;
      if (!(target instanceof Element) || target.closest("[data-vi-no-track]")) return;
      // A single DOM source, not the custom event emitted by the same banner.
      const key = measureAction(target.closest("[data-vi-track]")?.getAttribute("data-vi-track"));
      if (!key || !readBrowserChoice().optedIn) return;
      const now = Date.now();
      if (lastAction.current?.key === key && now-lastAction.current.at < 1000) return;
      lastAction.current = {key,at:now};
      const v = await browserVisit();
      if (!v || !active || !readBrowserChoice().optedIn) return;
      if (v.started) await measurementPage(v.id,true);
      if (!active || !readBrowserChoice().optedIn) return;
      lastTouch.current = Date.now();
      await post({kind:"click",visitId:v.id,group,action:key});
    }
    function changed() {
      if (!readBrowserChoice().optedIn) {
        clearApprovalCache(); pageSeen.current=null; lastAction.current=null; lastTouch.current=0;
      }
      void page();
    }
    function storage(e:StorageEvent) { if (isChoiceStorageEvent(e.key)) changed(); }
    void page();
    document.addEventListener("click",action,{capture:true});
    document.addEventListener("visibilitychange",changed);
    window.addEventListener("focus",changed);
    window.addEventListener("storage",storage);
    window.addEventListener(CHOICE_CHANGED_EVENT,changed);
    return () => {
      active=false;
      document.removeEventListener("click",action,{capture:true});
      document.removeEventListener("visibilitychange",changed);
      window.removeEventListener("focus",changed);
      window.removeEventListener("storage",storage);
      window.removeEventListener(CHOICE_CHANGED_EVENT,changed);
    };
  },[pathname]);
  return null;
}
