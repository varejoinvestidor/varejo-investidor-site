import { getPageMetadata, CareersPage } from "./CareersPageView";

export const revalidate = 60;
export const generateMetadata = getPageMetadata;
export default CareersPage;
