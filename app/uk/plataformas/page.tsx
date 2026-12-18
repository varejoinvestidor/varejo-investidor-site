import { PlatformHub } from "../../../src/components/platforms/PlatformHub";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
export const metadata = buildPageMetadata("/plataformas", "uk", {
  alternates: { canonical: "/uk/plataformas", languages: { uk: "/uk/plataformas", ms: "/ms/plataformas" } },
});
export default PlatformHub;
