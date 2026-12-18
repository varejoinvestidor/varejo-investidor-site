import { rolloutToolMetadata } from "../../../ferramentas/rolloutMetadata";
import { panelText } from "../../../ferramentas/painel-global/rolloutCopy";
export { default } from "../../../ferramentas/painel-global/page";

export function generateMetadata() {
  return rolloutToolMetadata("/ferramentas/painel-global", "uk", {
    title: panelText("uk", "Painel Global", "Global Dashboard"),
    description: panelText("uk", "Compare indicadores por país e consulte as fontes.", "Compare indicators by country and consult their sources."),
  });
}
