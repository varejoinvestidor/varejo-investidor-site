import {
  createPublisherHubMetadata,
  PublisherArticlesHubPage,
} from "../../src/publisher/public/articleRoutes";
import "../insights-research.css";

// Match the verified catalog refresh interval.
export const revalidate = 300;

export const metadata = createPublisherHubMetadata("pt", "pt");

export default async function PublisherArticlesHub() {
  return PublisherArticlesHubPage({ language: "pt", pageLocale: "pt" });
}
