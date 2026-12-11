"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ROLE_LABELS } from "../permissions";
import { ADMIN_FUNCTION_LABEL, type AdminFunction } from "./access";
import type { PublisherProfile } from "../types";
import { createPublisherBrowserClient } from "../supabase/browser";
import { AdminIcon } from "./AdminIcon";
import { AdminBrand } from "./AdminBrand";
import { AdminFunctionSwitch } from "./AdminFunctionSwitch";
import { AdminMobileNav } from "./AdminMobileNav";
import { AdminThemeProvider, useAdminThemeContext } from "./AdminThemeProvider";
import { AdminThemeToggle } from "./AdminThemeToggle";
import { AdminWorkspaceNav } from "./AdminWorkspaceNav";

type WorkspaceSession = { profile: PublisherProfile; view: AdminFunction | null };
const AdminWorkspaceSession = createContext<WorkspaceSession | null>(null);

export function useAdminWorkspaceSession() {
  const session = useContext(AdminWorkspaceSession);
  if (!session) throw new Error("Admin workspace requires the protected shell.");
  return session;
}

export function AdminShell({ profile, view, children }: WorkspaceSession & { children: ReactNode }) {
  return (
    <AdminWorkspaceSession.Provider value={{ profile, view }}>
      <AdminThemeProvider>
        <AdminShellInner>{children}</AdminShellInner>
      </AdminThemeProvider>
    </AdminWorkspaceSession.Provider>
  );
}

function AdminShellInner({ children }: { children: ReactNode }) {
  const { profile, view } = useAdminWorkspaceSession();
  const router = useRouter();
  const { theme, setTheme } = useAdminThemeContext();

  async function signOut() {
    const client = createPublisherBrowserClient();
    if (client) await client.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell min-h-screen text-paper" data-admin-theme={theme}>
      <div className="flex min-h-screen">
        <aside className="admin-shell-aside admin-workspace-sidebar hidden w-60 shrink-0 border-r border-line/10 lg:flex lg:flex-col">
          <div className="border-b border-line/10 px-5 py-5">
            <AdminBrand subtitle="Painel administrativo" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            {view ? <AdminFunctionSwitch value={view} /> : null}
            <AdminWorkspaceNav view={view} role={profile.role} />
          </div>
          <div className="border-t border-line/10 px-4 py-4">
            <p className="truncate text-sm font-medium text-paper/90">{profile.full_name ?? profile.email}</p>
            <p className="mt-0.5 text-xs text-paper/60">
              {ROLE_LABELS[profile.role]}
              {view && view !== "equipe" ? ` · prévia: ${ADMIN_FUNCTION_LABEL[view]}` : ""}
            </p>
            <div className="mt-3">
              <AdminThemeToggle theme={theme} onChange={setTheme} />
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="admin-shell-header flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3 lg:px-8">
            <AdminMobileNav theme={theme} onThemeChange={setTheme} view={view} role={profile.role} />
            <p className="hidden text-sm font-semibold text-paper/70 lg:block">Administração</p>
            <div className="ml-auto flex min-w-0 items-center justify-end gap-3 text-sm text-paper/70">
              <a href="/" className="admin-header-action transition hover:text-gold" target="_blank" rel="noopener noreferrer">
                <AdminIcon name="external" /><span>Ver site</span>
              </a>
              <button
                type="button"
                onClick={() => void signOut()}
                className="admin-header-action rounded border border-line/20 px-3 text-xs uppercase tracking-wider transition hover:border-gold/40 hover:text-paper"
              >
                <AdminIcon name="logout" /><span>Sair</span>
              </button>
            </div>
          </header>
          <main className="flex-1 px-3 py-6 pb-16 sm:px-4 sm:py-8 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
