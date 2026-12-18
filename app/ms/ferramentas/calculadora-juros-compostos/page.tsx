import Calculator from "../../../ferramentas/calculadora-juros-compostos/page";
import { compoundRolloutCopy } from "../../../ferramentas/calculadora-juros-compostos/compoundRolloutCopy";
import { shareSummary } from "../../../../src/seo/socialImage";

export function generateMetadata() {
  const { copy } = compoundRolloutCopy.ms;
  const path = "/ms/ferramentas/calculadora-juros-compostos";
  return { ...shareSummary(path, `${copy.title} | Varejo Investidor`, copy.subtitle, "ms"), alternates: { canonical: path, languages: { uk: "/uk/ferramentas/calculadora-juros-compostos", ms: "/ms/ferramentas/calculadora-juros-compostos" } } };
}

export default function Page() { return <Calculator />; }
