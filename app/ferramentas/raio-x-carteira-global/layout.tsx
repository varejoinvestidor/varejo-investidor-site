import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { isLimitedWebsiteLocale } from "../../../src/i18n/locales";
import { rolloutToolMetadata } from "../rolloutMetadata";
import { portfolioRolloutCopy } from "./rolloutCopy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await headers()).get("x-varejo-locale");
  if (!isLimitedWebsiteLocale(locale)) return {};
  const { title, subtitle: description } = portfolioRolloutCopy(locale).copy;
  return rolloutToolMetadata("/ferramentas/raio-x-carteira-global", locale, { title, description });
}

export default function Layout({ children }: { children: ReactNode }) { return children; }
