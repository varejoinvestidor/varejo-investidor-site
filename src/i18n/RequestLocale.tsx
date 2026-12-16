"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "./locales";

const RequestLocale = createContext<Locale | null>(null);

export function RequestLocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <RequestLocale.Provider value={locale}>{children}</RequestLocale.Provider>;
}

export function useRequestLocale(fallback: Locale) {
  return useContext(RequestLocale) ?? fallback;
}
