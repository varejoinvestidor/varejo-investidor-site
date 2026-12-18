import { rolloutToolMetadata } from "../../../ferramentas/rolloutMetadata";
import { calendarRolloutCopy } from "../../../ferramentas/calendario-economico/rolloutCopy";
export { default } from "../../../ferramentas/calendario-economico/page";

export function generateMetadata() {
  const { title, subtitle: description } = calendarRolloutCopy.uk;
  return rolloutToolMetadata("/ferramentas/calendario-economico", "uk", { title, description });
}
