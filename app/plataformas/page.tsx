import type { Metadata } from "next";
import { PlatformHub } from "../../src/components/platforms/PlatformHub";

export const metadata: Metadata = {
  title: "Plataformas de negociação e análise | Varejo Investidor",
  description: "Compare MetaTrader 5, cTrader e TradingView: gráficos, tipos de uso, integração com corretoras e primeiros passos em demonstração.",
};

export default function PlatformsPage() {
  return <PlatformHub />;
}
