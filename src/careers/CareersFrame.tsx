"use client";

import { SiteChrome, SupportFooter, useSiteLocale } from "../components/SiteSections";

export function CareersFrame({ children }: { children: React.ReactNode }) {
  const { locale, t, changeLocale } = useSiteLocale();
  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      {children}
      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </>
  );
}
