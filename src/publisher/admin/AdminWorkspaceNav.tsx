"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminIcon, adminAreaIcon, adminRouteIcon } from "./AdminIcon";
import { adminWorkspaces, workspaceActiveHref } from "./workspace";
import type { AdminFunction } from "./access";
import type { PublisherRole } from "../types";

export function AdminWorkspaceNav({
  role,
  view,
  onNavigate,
}: {
  role: PublisherRole;
  view: AdminFunction | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname() ?? "/admin";
  const currentHref = workspaceActiveHref(pathname);

  return (
    <nav aria-label="Áreas do painel" className="admin-workspace-nav">
      <Link href="/admin" prefetch={false} onClick={onNavigate} aria-current={pathname === "/admin" ? "page" : undefined} className={`admin-nav-link ${pathname === "/admin" ? "admin-nav-link-active" : ""}`}>
        <AdminIcon name="overview" /><span>Visão geral</span>
      </Link>
      {adminWorkspaces(role, view).map((workspace) => {
        const active = pathname !== "/admin" && workspace.items.some(({ href }) => href === currentHref);
        return (
          <details key={`${workspace.id}:${pathname}:${view ?? role}`} className="admin-workspace-nav-group" open={active}>
            <summary><span className="admin-icon-label"><AdminIcon name={adminAreaIcon(workspace.id)} /><span>{workspace.label}</span></span></summary>
            <ul>
              {workspace.items.map(({ href, label }) => (
                <li key={href}>
                  <Link prefetch={false} href={href} onClick={onNavigate} aria-current={href === currentHref ? "page" : undefined} className={`admin-nav-link ${href === currentHref ? "admin-nav-link-active" : ""}`}>
                    <AdminIcon name={adminRouteIcon(href)} /><span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}
