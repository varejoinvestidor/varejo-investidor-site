import Link from "next/link";
import { requirePartnershipPage } from "../../../../src/publisher/admin/requireAdminPage";

export default async function PartnershipLayout({ children }: { children: React.ReactNode }) {
  await requirePartnershipPage();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <nav aria-label="Localização" className="flex flex-wrap items-center gap-2 text-xs text-paper/65">
        <Link href="/admin" prefetch={false} className="hover:text-gold hover:underline">Painel</Link>
        <span aria-hidden="true">/</span>
        <Link href="/admin/partnership" prefetch={false} className="font-semibold hover:text-gold hover:underline">Partnership</Link>
      </nav>
      {children}
    </div>
  );
}
