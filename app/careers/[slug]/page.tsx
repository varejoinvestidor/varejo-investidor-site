import { getPageMetadata, CareerJobPage } from "./CareerJobPageView";

export const revalidate = 60;
export const generateMetadata = getPageMetadata;
export default CareerJobPage;
