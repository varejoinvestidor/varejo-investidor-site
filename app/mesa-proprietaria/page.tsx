import { headers } from "next/headers";
import { isSupportedLocale } from "../../src/i18n/locales";
import { MesaContent, mesaMetadata } from "./MesaContent";

function requestLocale() {
  const raw = headers().get("x-varejo-locale");
  return isSupportedLocale(raw) ? raw : "pt";
}

export function generateMetadata() {
  return mesaMetadata(requestLocale());
}

export default function PropDeskPage() {
  return <MesaContent locale={requestLocale()} />;
}
