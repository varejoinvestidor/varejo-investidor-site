import { careersMetadata, renderCareers } from "../../careers/CareersPageView";

export const revalidate = 60;
export const generateMetadata = () => careersMetadata("uk");
export default function Page() { return renderCareers("uk"); }
