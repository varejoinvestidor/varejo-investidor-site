import { notFound } from "next/navigation";
import { normalizeUrlLocaleSegment } from "../../../src/i18n/routing";
import { MesaContent, mesaMetadata } from "../../mesa-proprietaria/MesaContent";

function resolveLocale(raw: string) {
  const locale = normalizeUrlLocaleSegment(raw);
  if (!locale) notFound();
  return locale;
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  return mesaMetadata(resolveLocale(params.locale));
}

export default function LocalizedMesaPage({ params }: { params: { locale: string } }) {
  return <MesaContent locale={resolveLocale(params.locale)} />;
}
