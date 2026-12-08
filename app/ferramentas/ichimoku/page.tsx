import type { Metadata } from "next";
import { headers } from "next/headers";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { isSupportedLocale } from "../../../src/i18n/locales";
import { IchimokuGuidePage } from "./IchimokuGuidePage";

export function generateMetadata(): Metadata {
  const requested = headers().get("x-varejo-locale");
  const locale = isSupportedLocale(requested) ? requested : "pt";
  const pt = locale === "pt";
  return buildPageMetadata("/ferramentas/ichimoku", locale, {
    title: pt ? "Ichimoku: como ler a nuvem e o Chikou | Varejo Investidor" : "Ichimoku: reading the cloud and Chikou | Varejo Investidor",
    description: pt
      ? "Entenda as cinco linhas do Ichimoku, a nuvem azul de venda, a nuvem vermelha de compra e o Chikou amarelo com exemplos e cenários 3D."
      : "Learn the five Ichimoku components, Varejo's blue and red clouds and yellow Chikou, with worked examples and interactive 3D scenarios.",
  });
}

export default function Page() {
  return <IchimokuGuidePage />;
}
