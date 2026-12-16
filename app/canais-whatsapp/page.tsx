import type { Metadata } from "next";
import WhatsAppChannelsLanding from "./WhatsappChannelsLanding";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function CanaisWhatsAppPage() {
  return <WhatsAppChannelsLanding />;
}
