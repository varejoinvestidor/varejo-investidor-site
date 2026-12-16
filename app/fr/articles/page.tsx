import {
  createPublisherHubMetadata,
  PublisherArticlesHubPage,
} from "../../../src/publisher/public/articleRoutes";
import "../../insights-research.css";

export const revalidate = 3600;

export const metadata = createPublisherHubMetadata("fr", "fr");

export default async function PublisherArticlesHub() {
  return PublisherArticlesHubPage({ language: "fr", pageLocale: "fr" });
}
