import { AdvancedFormation } from "../../nivel-lobo/AdvancedFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/nivel-lobo", "uk", { title: "Рівень Lobo | Varejo Investidor", description: "З’ясуйте, що рухає ціною, за яких обставин ідея втрачає силу й як оцінити ризик до угоди." });
export default function LocalLevelPage() { return <AdvancedFormation locale="uk" level="lobo" />; }
