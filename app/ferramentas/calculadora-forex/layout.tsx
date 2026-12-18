import type { Metadata } from "next";
import { headers } from "next/headers";
import { isLimitedWebsiteLocale } from "../../../src/i18n/locales";
import { rolloutToolMetadata } from "../rolloutMetadata";
import { forexLocalizedCopy } from "./rolloutCopy";
import type { ReactNode } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const request = await headers();
  const locale = request.get("x-varejo-locale");
  if (!isLimitedWebsiteLocale(locale)) return {};
  const { h1: title, intro: description } = forexLocalizedCopy(locale);
  return rolloutToolMetadata("/ferramentas/calculadora-forex", locale, { title, description });
}

export default function ForexCalculatorLayout({ children }: { children: ReactNode }) {
  return children;
}
