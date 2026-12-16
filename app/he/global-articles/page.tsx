import {
  createPublisherHubMetadata,
  PublisherArticlesHubPage,
} from "../../../src/publisher/public/articleRoutes";
import "../../insights-research.css";

export const revalidate = 3600;

export const metadata = createPublisherHubMetadata("he", "he");

export default async function PublisherArticlesHub() {
  return PublisherArticlesHubPage({ language: "he", pageLocale: "he" });
}
