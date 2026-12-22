import SelectPage from "../../select/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { wealthPageSeo } from "../../../src/seo/wealthPageSeo";
import { SelectFaqInitialProvider } from "../../../src/components/select/SelectFaq";
import { selectFaqItems } from "../../../src/select/faq/resolve";
import "../../select/select-premium.css";

export const metadata = buildPageMetadata("/select", "tl", {
  title: "Varejo Investidor Select",
  description: wealthPageSeo("/select", "tl")?.description,
});
export default async function LocalizedSelectPage() {
  const faq = await selectFaqItems("tl");
  return <SelectFaqInitialProvider items={faq.answerLocale === "tl" ? faq.items : null}><SelectPage /></SelectFaqInitialProvider>;
}
