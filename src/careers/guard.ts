import { redirect } from "next/navigation";
import { canManageCareers } from "./logic";
import { getPublisherSession } from "../publisher/supabase/server";
import { careersDb } from "./queries";

export { canManageCareers };

export async function requireCareersAccess() {
  const { user, profile } = await getPublisherSession();
  if (!user || !profile) redirect("/admin/login?returnTo=/admin/recrutamento");
  if (profile.role === "admin") return { user, profile, recruiter: true };
  const db = careersDb();
  if (!db) redirect("/admin");
  // Verify only the authenticated user's membership. An unavailable list is
  // not an empty list: the inherited editor bootstrap rule requires proof.
  const membership = await db.from("careers_recruiters")
    .select("user_id").eq("user_id", user.id).maybeSingle();
  if (membership.error) redirect("/admin");
  if (membership.data?.user_id === user.id) return { user, profile, recruiter: true };
  if (profile.role === "editor") {
    const { count, error } = await db.from("careers_recruiters")
      .select("user_id", { count: "exact", head: true });
    if (!error && count === 0 && canManageCareers(profile.role, user.id, [])) {
      return { user, profile, recruiter: true };
    }
  }
  redirect("/admin/acesso-bloqueado?area=Recrutamento&precisa=equipe");
}
