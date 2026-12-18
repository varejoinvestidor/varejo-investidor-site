import LocalizedLaunchHome from "../../src/components/LocalizedLaunchHome";
import { buildPageMetadata } from "../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/", "uk", {
  title: "Світові ринки для роздрібних інвесторів | Varejo Investidor",
  description: "Фінансова освіта та аналіз світових ринків українською.",
});

export default function Page() {
  return <LocalizedLaunchHome launchLocale="uk" />;
}
