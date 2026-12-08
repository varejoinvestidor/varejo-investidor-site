import type { Metadata } from "next";
import { headers } from "next/headers";
import { ToolsDirectory } from "./ToolsDirectory";

export function generateMetadata(): Metadata {
  const locale = headers().get("x-varejo-locale") ?? "pt";
  const copy = locale === "pt"
    ? { title: "Ferramentas para investidores", description: "Explore as calculadoras Forex e de juros compostos, o Raio-X da Carteira Global e o calendário econômico." }
    : locale === "es"
      ? { title: "Herramientas para inversores", description: "Explora las calculadoras de Forex e interés compuesto, la radiografía de la cartera y el calendario económico." }
      : { title: "Investor tools", description: "Explore Forex and compound interest calculators, the Global Portfolio X-Ray and the economic calendar." };
  return { ...copy, title: `${copy.title} | Varejo Investidor` };
}

export default function ToolsPage() {
  return <ToolsDirectory />;
}
