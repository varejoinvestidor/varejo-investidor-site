import { notFound } from "next/navigation";
import { normalizeUrlLocaleSegment } from "../../../src/i18n/routing";
import Page from "../../services/page";

export default async function LocalizedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!normalizeUrlLocaleSegment(locale)) notFound();
  return <Page />;
}
