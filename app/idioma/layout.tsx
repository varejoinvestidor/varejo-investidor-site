import type { Metadata } from "next";
import "../language-gate.css";

export const metadata: Metadata = {
  robots: { index: false, follow: true },

};

export default function IdiomaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
