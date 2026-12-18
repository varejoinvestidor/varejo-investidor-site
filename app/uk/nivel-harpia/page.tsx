import { AdvancedFormation } from "../../nivel-lobo/AdvancedFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/nivel-harpia", "uk", { title: "Рівень Harpia | Varejo Investidor", description: "Пов’яжіть ставки, валюти й геополітику з розподілом, захистом і наступністю сімейного капіталу." });
export default function LocalLevelPage() { return <AdvancedFormation locale="uk" level="harpia" />; }
