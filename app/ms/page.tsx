import LocalizedLaunchHome from "../../src/components/LocalizedLaunchHome";
import { buildPageMetadata } from "../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/", "ms", {
  title: "Pasaran global untuk pelabur runcit | Varejo Investidor",
  description: "Pendidikan kewangan dan analisis pasaran global dalam bahasa Melayu.",
});

export default function Page() {
  return <LocalizedLaunchHome launchLocale="ms" />;
}
