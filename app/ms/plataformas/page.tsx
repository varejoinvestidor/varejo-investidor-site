import { PlatformHub } from "../../../src/components/platforms/PlatformHub";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
export const metadata = buildPageMetadata("/plataformas", "ms", {
  alternates: { canonical: "/ms/plataformas", languages: { uk: "/uk/plataformas", ms: "/ms/plataformas" } },
});
export default PlatformHub;
