import { FormigaFormation } from "../../nivel-formiga/FormigaFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/nivel-formiga", "ms", { title: "Tahap Formiga | Varejo Investidor", description: "Formiga ialah titik permulaan program Varejo Investidor. Susun kewangan, fahami cara pasaran berfungsi dan berlatih menilai risiko sebelum menggunakan wang anda." });
export default function LocalLevelPage() { return <FormigaFormation locale="ms" />; }
