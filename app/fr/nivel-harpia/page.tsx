import { AdvancedFormation } from "../../nivel-lobo/AdvancedFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { getNativeHarpiaLocale } from "../../../src/data/nativeHarpiaLocale";

const copy = getNativeHarpiaLocale("fr")!;
export const metadata = buildPageMetadata("/nivel-harpia", "fr", {
  title: copy.title + " | Varejo Investidor",
  description: copy.editorial.intro,
});

export default function LocalLevelPage() {
  return <AdvancedFormation locale="fr" level="harpia" />;
}
