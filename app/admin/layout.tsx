import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "../../src/config/site";
import { INSTITUTIONAL_CHARACTER_ART } from "../../src/data/institutionalCharacterArt";
import { AdminDocumentLocale } from "./AdminDocumentLocale";
import "./admin.css";

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: INSTITUTIONAL_CHARACTER_ART.trio.src,
    apple: INSTITUTIONAL_CHARACTER_ART.trio.src,
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="contents" lang="pt-BR" dir="ltr">
      <AdminDocumentLocale />
      {children}
    </div>
  );
}
