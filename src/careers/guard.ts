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
  if (!db) {
    if (profile.role === "editor") return { user, profile, recruiter: true };
    redirect("/admin");
  }
  const { data, error } = await db.from("careers_recruiters").select("user_id");
  if (error) {
    if (profile.role === "editor") return { user, profile, recruiter: true };
    redirect("/admin");
  }
  const ids = (data ?? []).map((row) => row.user_id as string);
  if (ids.length === 0 && profile.role === "editor") return { user, profile, recruiter: true };
  if (ids.includes(user.id)) return { user, profile, recruiter: true };
  redirect("/admin/acesso-bloqueado?area=Recrutamento&precisa=equipe");
}
