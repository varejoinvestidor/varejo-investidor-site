import { notFound } from "next/navigation";
import { PlatformPage } from "../../../src/components/PlatformPage";
import { getPlatformContent, platformSlugs } from "../../../src/data/platformContent";


export function generateStaticParams() {
  return platformSlugs.map((platform) => ({ platform }));
}

export default function PlatformPtPage({ params }: { params: { platform: string } }) {
  if (!getPlatformContent("pt", params.platform)) notFound();
  return <PlatformPage pageLocale="pt" slug={params.platform} />;
}
