import { rolloutToolMetadata } from "../../../ferramentas/rolloutMetadata";
import { calendarRolloutCopy } from "../../../ferramentas/calendario-economico/rolloutCopy";
export { default } from "../../../ferramentas/calendario-economico/page";

export function generateMetadata() {
  const { title, subtitle: description } = calendarRolloutCopy.ms;
  return rolloutToolMetadata("/ferramentas/calendario-economico", "ms", { title, description });
}
