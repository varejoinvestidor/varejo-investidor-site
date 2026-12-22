import SelectPage from "../../select/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { wealthPageSeo } from "../../../src/seo/wealthPageSeo";
import { SelectFaqInitialProvider } from "../../../src/components/select/SelectFaq";
import { selectFaqItems } from "../../../src/select/faq/resolve";
import "../../select/select-premium.css";

export const metadata = buildPageMetadata("/select", "bn", {
  title: "Varejo Investidor Select",
  description: wealthPageSeo("/select", "bn")?.description,
});
export default async function LocalizedSelectPage() {
  const faq = await selectFaqItems("bn");
  return <SelectFaqInitialProvider items={faq.answerLocale === "bn" ? faq.items : null}><SelectPage /></SelectFaqInitialProvider>;
}
