import {
  createPublisherSlugMetadata,
  PublisherArticleSlugPage,
  staticParamsForPublisherAndLegacy,
} from "../../../../src/publisher/public/articleRoutes";
import "../../../insights-research.css";

export const revalidate = 3600;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return staticParamsForPublisherAndLegacy("th", "th");
}

export async function generateMetadata({ params }: Props) {
  return createPublisherSlugMetadata("th", "th", params.slug);
}

export default async function PublisherArticleSlug({ params }: Props) {
  return PublisherArticleSlugPage({ language: "th", pageLocale: "th", slug: params.slug });
}
