"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AdminThemeToggle } from "./AdminThemeToggle";
import { AdminFunctionSwitch } from "./AdminFunctionSwitch";
import { AdminWorkspaceNav } from "./AdminWorkspaceNav";
import type { AdminFunction } from "./access";
import type { AdminTheme } from "./useAdminTheme";
import type { PublisherRole } from "../types";

export function AdminMobileNav({ theme, onThemeChange, view, role }: {
  theme: AdminTheme;
  onThemeChange: (theme: AdminTheme) => void;
  view: AdminFunction | null;
  role: PublisherRole;
}) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    element.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = prev;
      trigger.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded border border-line/20 px-3 py-2 text-xs font-bold uppercase tracking-wider text-paper/80 lg:hidden"
        aria-expanded={open}
        aria-controls="admin-mobile-drawer"
      >
        <span className="grid gap-1" aria-hidden>
          <span className="block h-0.5 w-4 bg-gold" />
          <span className="block h-0.5 w-4 bg-gold" />
          <span className="block h-0.5 w-4 bg-gold" />
        </span>
        Menu
      </button>

      <dialog
        ref={dialog}
        id="admin-mobile-drawer"
        aria-labelledby="admin-mobile-heading"
        className="admin-shell-aside admin-workspace-drawer"
        onCancel={(event) => { event.preventDefault(); setOpen(false); }}
        onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
      >
        {open ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3">
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-gold">Varejo Investidor</p>
                <p className="text-sm font-semibold text-paper" id="admin-mobile-heading">Menu administrativo</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded border border-line/20 text-paper/70"
                aria-label="Fechar menu"
              >
                ✕
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
              {view ? <AdminFunctionSwitch value={view} /> : null}
              <AdminWorkspaceNav view={view} role={role} onNavigate={() => setOpen(false)} />
              <div className="mt-4 border-t border-line/10 px-3 py-4">
                <p className="admin-section-label">Tema</p>
                <div className="mt-2">
                  <AdminThemeToggle theme={theme} onChange={onThemeChange} />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
