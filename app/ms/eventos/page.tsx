import EventsClient from "../../eventos/EventsClient";
import { rolloutEvents } from "../../eventos/rolloutEvents";
import { shareSummary } from "../../../src/seo/socialImage";

export function generateMetadata() {
  const { copy, ui } = rolloutEvents.ms;
  return { ...shareSummary("/ms/eventos", copy.title, ui.meta, "ms"), alternates: { canonical: "/ms/eventos", languages: { uk: "/uk/eventos", ms: "/ms/eventos" } } };
}
export default function Page() { return <EventsClient initialLocale="ms" />; }
