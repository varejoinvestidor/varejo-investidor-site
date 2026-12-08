import type { Metadata } from "next";
import { headers } from "next/headers";
import { buildPageMetadata } from "../../src/data/localeMetadata";
import "./select-premium.css";

export function generateMetadata(): Metadata {
  const locale = headers().get("x-varejo-locale") ?? "pt";
  return buildPageMetadata("/select", locale);
}

export default function SelectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
