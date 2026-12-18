import type { Metadata } from "next";
import { headers } from "next/headers";
import { isLimitedWebsiteLocale } from "../../src/i18n/locales";
import { rolloutToolMetadata } from "./rolloutMetadata";
import { toolsDirectoryCopy } from "../../src/data/toolsDirectoryCopy";
import { ToolsDirectory } from "./ToolsDirectory";

export async function generateMetadata(): Promise<Metadata> {
  const request = await headers();
  const locale = request.get("x-varejo-locale");
  if (!isLimitedWebsiteLocale(locale)) return {};
  const { kicker: title, intro: description } = toolsDirectoryCopy[locale];
  return rolloutToolMetadata("/ferramentas", locale, { title, description });
}

export default function ToolsPage() {
  return <ToolsDirectory />;
}
