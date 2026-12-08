"use client";

import type { ReactNode } from "react";
import { SiteChrome, SupportFooter, useSiteLocale } from "../../src/components/SiteSections";
import { translations, type Locale } from "../../src/i18n";

export function DeskLayoutShell({ children, initialLocale }: { children: ReactNode; initialLocale: Locale }) {
  const { changeLocale } = useSiteLocale();
  const t = translations[initialLocale];
  return <>
    <SiteChrome t={t} locale={initialLocale} onLocaleChange={changeLocale} />
    {children}
    <SupportFooter t={t} locale={initialLocale} onLocaleChange={changeLocale} />
  </>;
}
