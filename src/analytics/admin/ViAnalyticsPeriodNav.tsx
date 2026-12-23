"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ANALYTICS_PERIOD_OPTIONS } from "../periods";

export function ViAnalyticsPeriodNav() {
  const pathname = usePathname() ?? "/admin/vi-administrador";
  const searchParams = useSearchParams();
  const active = searchParams?.get("period") ?? "30d";

  return (
    <nav aria-label="Período dos dados" className="admin-analytics-links flex flex-wrap gap-2">
      {ANALYTICS_PERIOD_OPTIONS.map((option) => {
        const selected = active === option.key;
        const href = `${pathname}?period=${option.key}`;
        return (
          <Link
            key={option.key}
            href={href}
            aria-current={selected ? "page" : undefined}
            className="admin-analytics-link"
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
