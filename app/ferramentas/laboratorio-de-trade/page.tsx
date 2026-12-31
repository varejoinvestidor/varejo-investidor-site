import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupportedLocale } from "../../../src/i18n/locales";
import { localizedPath } from "../../../src/i18n/routing";
import { TradeLab } from "./TradeLab";

export const metadata: Metadata = {
  title: "Laboratório de Trade | Varejo Investidor",
  description: "Pratique decisões de análise técnica em gráficos fictícios, sem dinheiro real.",
  robots: { index: false, follow: false },
};

export default function Page() {
  // A manually entered localized URL must not pretend the Portuguese pilot is translated.
  const locale = headers().get("x-varejo-locale");
  if (isSupportedLocale(locale) && locale !== "pt") redirect(localizedPath("/ferramentas", locale));
  return <TradeLab />;
}
