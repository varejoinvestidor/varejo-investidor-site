import Calculator from "../../../ferramentas/calculadora-juros-compostos/page";
import { compoundRolloutCopy } from "../../../ferramentas/calculadora-juros-compostos/compoundRolloutCopy";
import { shareSummary } from "../../../../src/seo/socialImage";

export function generateMetadata() {
  const { copy } = compoundRolloutCopy.uk;
  const path = "/uk/ferramentas/calculadora-juros-compostos";
  return { ...shareSummary(path, `${copy.title} | Varejo Investidor`, copy.subtitle, "uk"), alternates: { canonical: path, languages: { uk: "/uk/ferramentas/calculadora-juros-compostos", ms: "/ms/ferramentas/calculadora-juros-compostos" } } };
}

export default function Page() { return <Calculator />; }
