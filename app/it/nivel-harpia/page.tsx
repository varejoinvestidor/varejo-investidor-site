import { AdvancedFormation } from "../../nivel-lobo/AdvancedFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { getNativeHarpiaLocale } from "../../../src/data/nativeHarpiaLocale";

const copy = getNativeHarpiaLocale("it")!;
export const metadata = buildPageMetadata("/nivel-harpia", "it", {
  title: copy.title + " | Varejo Investidor",
  description: copy.editorial.intro,
});

export default function LocalLevelPage() {
  return <AdvancedFormation locale="it" level="harpia" />;
}
