import {
  createPublisherSlugMetadata,
  PublisherArticleSlugPage,
  staticParamsForPublisherAndLegacy,
} from "../../../../src/publisher/public/articleRoutes";
import "../../../insights-research.css";

export const revalidate = 3600;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return staticParamsForPublisherAndLegacy("zh", "zh");
}

export async function generateMetadata({ params }: Props) {
  return createPublisherSlugMetadata("zh", "zh", params.slug);
}

export default async function PublisherArticleSlug({ params }: Props) {
  return PublisherArticleSlugPage({ language: "zh", pageLocale: "zh", slug: params.slug });
}
