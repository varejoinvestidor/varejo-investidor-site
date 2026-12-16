import {
  createPublisherHubMetadata,
  PublisherArticlesHubPage,
} from "../../../src/publisher/public/articleRoutes";
import "../../insights-research.css";

export const revalidate = 3600;

export const metadata = createPublisherHubMetadata("ko", "ko");

export default async function PublisherArticlesHub() {
  return PublisherArticlesHubPage({ language: "ko", pageLocale: "ko" });
}
