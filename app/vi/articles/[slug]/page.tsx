import {
  createPublisherSlugMetadata,
  PublisherArticleSlugPage,
  staticParamsForPublisherAndLegacy,
} from "../../../../src/publisher/public/articleRoutes";
import "../../../insights-research.css";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return staticParamsForPublisherAndLegacy("vi", "vi");
}

export async function generateMetadata(props: Props) {
  const params = await props.params;
  return createPublisherSlugMetadata("vi", "vi", params.slug);
}

export default async function PublisherArticleSlug(props: Props) {
  const params = await props.params;
  return PublisherArticleSlugPage({ language: "vi", pageLocale: "vi", slug: params.slug });
}
