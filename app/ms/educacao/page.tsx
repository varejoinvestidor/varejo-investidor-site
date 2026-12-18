import EducationPage from "../../educacao/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { formationWebsiteRollout } from "../../../src/data/formationWebsiteRollout";
export const metadata = buildPageMetadata("/educacao", "ms", formationWebsiteRollout.ms.seo);
export default EducationPage;
