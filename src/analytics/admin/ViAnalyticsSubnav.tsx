"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/vi-administrador", label: "Visão geral", exact: true },
  { href: "/admin/vi-administrador/paginas", label: "Páginas" },
  { href: "/admin/vi-administrador/cliques", label: "Cliques & CTAs" },
  { href: "/admin/vi-administrador/regioes", label: "Regiões" },
  { href: "/admin/vi-administrador/relatorios", label: "Relatórios" },
  { href: "/admin/vi-administrador/redes-sociais", label: "Redes sociais" },
];

export function ViAnalyticsSubnav() {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Seções de dados do site" className="admin-analytics-links flex flex-wrap gap-2 border-b border-line/15 pb-4">
      {LINKS.map((link) => {
        const active = link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className="admin-analytics-link"
          >
            {link.label}
          </Link>
        );
      })}
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="admin-analytics-link admin-analytics-public ml-auto"
      >
        Site público ↗
      </a>
    </nav>
  );
}
