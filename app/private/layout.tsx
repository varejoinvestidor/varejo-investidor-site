import type { Metadata } from "next";
import { headers } from "next/headers";
import { buildPageMetadata } from "../../src/data/localeMetadata";

export function generateMetadata(): Metadata {
  const locale = headers().get("x-varejo-locale") ?? "pt";
  return buildPageMetadata("/private", locale);
}

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
