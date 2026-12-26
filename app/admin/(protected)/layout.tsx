import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "../../../src/publisher/admin/AdminShell";
import { AccessBlocked } from "../../../src/publisher/admin/AccessBlocked";
import { ADMIN_PREVIEW_COOKIE, accessDecision, effectiveAdminFunction } from "../../../src/publisher/admin/access";
import { AdminThemeBoot } from "./AdminThemeBoot";
import { getPublisherPageSession } from "../../../src/publisher/supabase/server";
import { isSupabaseConfigured } from "../../../src/publisher/env";
import { isPublisherStaffRole } from "../../../src/publisher/permissions";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    redirect("/admin/login");
  }

  const { user, profile } = await getPublisherPageSession();

  if (!user) {
    redirect("/admin/login?returnTo=/admin");
  }

  if (!profile) {
    redirect("/admin/login?returnTo=/admin&error=profile");
  }

  if (!isPublisherStaffRole(profile.role)) {
    redirect("/admin/login?returnTo=/admin&error=access");
  }

  const pathname = headers().get("x-varejo-pathname") ?? "/admin";
  const preview = cookies().get(ADMIN_PREVIEW_COOKIE)?.value;
  const view = effectiveAdminFunction(profile.role, preview);
  const decision = accessDecision(pathname, profile.role, preview);

  return (
  <>
    <AdminThemeBoot />
    <AdminShell profile={profile} view={view}>
      {decision.allowed || !decision.area ? (
        children
      ) : (
        <AccessBlocked
          area={decision.area.label}
          view={decision.view ?? "afiliado"}
          required={decision.required}
          directionOnly={decision.directionOnly}
        />
      )}
    </AdminShell>
  </>
  );
}
