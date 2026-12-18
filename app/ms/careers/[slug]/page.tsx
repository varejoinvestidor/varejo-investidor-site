import { careerJobMetadata, renderCareerJob } from "../../../careers/[slug]/CareerJobPageView";

export const revalidate = 60;
export const generateMetadata = ({ params }: { params: { slug: string } }) => careerJobMetadata("ms", params.slug);
export default function Page({ params }: { params: { slug: string } }) { return renderCareerJob("ms", params.slug); }
