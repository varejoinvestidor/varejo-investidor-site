import "../../language-gate.css";
import { NativeWhatsAppChannelsLanding } from "../../canais-whatsapp/WhatsappChannelsLanding";
import { nativeDirectory } from "../../canais-whatsapp/nativeChannels";
import { buildPageMetadata } from "../../../src/data/localeMetadata";

export const metadata = buildPageMetadata("/canais-whatsapp", "ms", {
  title: nativeDirectory.ms.title + " | Varejo Investidor",
  description: nativeDirectory.ms.subtitle,
  alternates: { canonical: "/ms/canais-whatsapp", languages: { uk: "/uk/canais-whatsapp", ms: "/ms/canais-whatsapp" } },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
});

export default function Page() {
  return <NativeWhatsAppChannelsLanding locale="ms" />;
}
