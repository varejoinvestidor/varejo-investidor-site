import SelectPage from "../../select/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { wealthPageSeo } from "../../../src/seo/wealthPageSeo";
import { SelectFaqInitialProvider } from "../../../src/components/select/SelectFaq";
import { selectFaqItems } from "../../../src/select/faq/resolve";
import "../../select/select-premium.css";

export const metadata = buildPageMetadata("/select", "id", {
  title: "Varejo Investidor Select",
  description: wealthPageSeo("/select", "id")?.description,
});
export default async function LocalizedSelectPage() {
  const faq = await selectFaqItems("id");
  return <SelectFaqInitialProvider items={faq.answerLocale === "id" ? faq.items : null}><SelectPage /></SelectFaqInitialProvider>;
}
