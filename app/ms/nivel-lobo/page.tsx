import { AdvancedFormation } from "../../nivel-lobo/AdvancedFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/nivel-lobo", "ms", { title: "Tahap Lobo | Varejo Investidor", description: "Fahami faktor yang menggerakkan harga, tentukan bila idea dagangan tidak lagi sah dan nilai saiz risiko sebelum bertindak." });
export default function LocalLevelPage() { return <AdvancedFormation locale="ms" level="lobo" />; }
