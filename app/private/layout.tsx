import type { Metadata } from "next";
import { socialImage } from "../../src/seo/socialImage";

export const metadata: Metadata = {
  title: "Private Varejo Investidor | Gestão Patrimonial Global",
  description:
    "Estrutura Private para aplicações a partir de R$ 5 milhões no Brasil ou US$ 1 milhão no exterior, com alocação global, controle patrimonial, relatórios mensais e acompanhamento estratégico.",
  alternates: {
    canonical: "/private",
  },
  openGraph: {
    title: "Private Varejo Investidor",
    description:
      "Gestão patrimonial global, controle patrimonial e acompanhamento estratégico para aplicações a partir de R$ 5 milhões no Brasil ou US$ 1 milhão no exterior.",
    url: "/private",
    siteName: "Varejo Investidor",
    type: "website",
    images: [socialImage()],
  },
  twitter: {
    card: "summary_large_image",
    images: [socialImage().url],
    title: "Private Varejo Investidor",
    description:
      "Alocação global, relatórios mensais e acompanhamento patrimonial para clientes Private.",
  },
};

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
