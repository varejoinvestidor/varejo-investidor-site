import AboutPage from "../../sobre/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import nativeAbout from "../../../src/data/aboutRollout.json";
export const metadata = buildPageMetadata("/sobre", "uk", nativeAbout.uk.seo);
export default AboutPage;
