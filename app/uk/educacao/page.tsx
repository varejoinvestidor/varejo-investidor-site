import EducationPage from "../../educacao/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { formationWebsiteRollout } from "../../../src/data/formationWebsiteRollout";
export const metadata = buildPageMetadata("/educacao", "uk", formationWebsiteRollout.uk.seo);
export default EducationPage;
