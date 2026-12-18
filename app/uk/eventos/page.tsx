import EventsClient from "../../eventos/EventsClient";
import { rolloutEvents } from "../../eventos/rolloutEvents";
import { shareSummary } from "../../../src/seo/socialImage";

export function generateMetadata() {
  const { copy, ui } = rolloutEvents.uk;
  return { ...shareSummary("/uk/eventos", copy.title, ui.meta, "uk"), alternates: { canonical: "/uk/eventos", languages: { uk: "/uk/eventos", ms: "/ms/eventos" } } };
}
export default function Page() { return <EventsClient initialLocale="uk" />; }
