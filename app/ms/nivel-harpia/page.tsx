import { AdvancedFormation } from "../../nivel-lobo/AdvancedFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/nivel-harpia", "ms", { title: "Tahap Harpia | Varejo Investidor", description: "Kaitkan kadar faedah, mata wang dan geopolitik dengan keputusan peruntukan, perlindungan serta kesinambungan kekayaan keluarga." });
export default function LocalLevelPage() { return <AdvancedFormation locale="ms" level="harpia" />; }
