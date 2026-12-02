"use client";

import Link from "next/link";
import { ADMIN_AREAS, ADMIN_FUNCTION_LABEL, canOpenArea, type AdminFunction } from "./access";
import type { PublisherRole } from "../types";

const GROUPS = ["Publisher", "VI Research", "Partnership", "Select", "Private", "VI Administrador", "Recrutamento", "Conta"] as const;

export function AdminAreaNav({
  view,
  role,
  pathname,
  onNavigate,
  compact,
}: {
  view: AdminFunction;
  role: PublisherRole;
  pathname: string;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  return (
    <div>
      {GROUPS.map((group, index) => {
        const items = ADMIN_AREAS.filter((area) => area.group === group && !(compact && area.href === "/admin/configuracoes"));
        if (!items.length) return null;
        return (
          <div key={group} className={index === 0 ? "" : "my-5 border-t border-line/12 pt-4"}>
            {index > 0 ? <p className="admin-section-label px-3">{group}</p> : null}
            <ul className={`${index === 0 ? "" : "mt-2"} space-y-0.5`}>
              {items.map((area) => {
                const open = canOpenArea(area, view, role);
                const active = area.href === "/admin" ? pathname === "/admin" : pathname === area.href || pathname.startsWith(`${area.href}/`);
                if (!open) {
                  const required = area.directionOnly && role !== "admin" ? "equipe" : area.min;
                  return (
                    <li key={area.href}>
                      <Link
                        href={`/admin/acesso-bloqueado?area=${encodeURIComponent(area.label)}&precisa=${required}&funcao=${view}${area.directionOnly && role !== "admin" ? "&direcao=1" : ""}`}
                        onClick={onNavigate}
                        className="admin-nav-link flex items-center justify-between text-paper/35"
                        aria-disabled="true"
                      >
                        <span>{area.label}</span>
                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-gold/70">Bloqueado</span>
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={area.href}>
                    <Link href={area.href} onClick={onNavigate} className={`admin-nav-link ${active ? "admin-nav-link-active" : ""}`}>
                      {area.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
