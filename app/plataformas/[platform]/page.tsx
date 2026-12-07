import { notFound } from "next/navigation";
import { PlatformPage } from "../../../src/components/PlatformPage";
import { getPlatformContent, platformSlugs } from "../../../src/data/platformContent";

export function generateStaticParams() {
  return platformSlugs.map((platform) => ({ platform }));
}

export async function generateMetadata(props: { params: Promise<{ platform: string }> }) {
  const params = await props.params;
  const content = getPlatformContent("pt", params.platform);
  if (!content) return {};
  return {
    title: `${content.title} | Varejo Investidor`,
    description: content.metaDescription,
  };
}

export default async function PlatformPtPage(props: { params: Promise<{ platform: string }> }) {
  const params = await props.params;
  if (!getPlatformContent("pt", params.platform)) notFound();
  return <PlatformPage pageLocale="pt" slug={params.platform} />;
}
