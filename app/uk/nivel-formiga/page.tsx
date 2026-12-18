import { FormigaFormation } from "../../nivel-formiga/FormigaFormation";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/nivel-formiga", "uk", { title: "Рівень Formiga | Varejo Investidor", description: "Formiga — початок навчання у Varejo Investidor. Упорядкуйте фінанси, дізнайтеся, як працюють ринки, і навчіться оцінювати ризик до того, як вкладати гроші." });
export default function LocalLevelPage() { return <FormigaFormation locale="uk" />; }
