import type { Metadata } from "next";
import { absoluteSiteUrl } from "../../../../src/config/site";
import { ichimokuText } from "../../../../src/data/ichimokuRolloutUi";
import Guide from "../../../ferramentas/ichimoku/page";

const locale = "ms" as const;
const canonical = absoluteSiteUrl(`/${locale}/ferramentas/ichimoku`);
const { title, intro: description } = ichimokuText[locale];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical, languages: { uk: "/uk/ferramentas/ichimoku", ms: "/ms/ferramentas/ichimoku" } },
  openGraph: { title, description, url: canonical, type: "article" },
};

export default Guide;
