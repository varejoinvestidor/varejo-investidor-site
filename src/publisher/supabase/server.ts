import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { ensurePublisherProfile, isVerifiedPublisherOwner } from "../admin/ensurePublisherProfile";
import { createPublisherServiceClient } from "./service";
import { isSupabaseConfigured, requireSupabaseAnonKey, requireSupabaseUrl } from "../env";
import type { PublisherProfile } from "../types";
import { aggregateDashboardPages, parseDashboardCounts, type PublisherDashboardCounts } from "../admin/dashboardCounts";

export function createPublisherServerClient() {
  if (!isSupabaseConfigured()) return null;

  const cookieStore = cookies();

  return createServerClient(requireSupabaseUrl(), requireSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Component, cookies set in middleware / route handlers
        }
      },
    },
  });
}

export async function getPublisherSession() {
  const supabase = createPublisherServerClient();
  if (!supabase) return { supabase: null, user: null, profile: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, profile: null };

  let { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (isVerifiedPublisherOwner(user)) {
    const needsProfileSync =
      !profile || profile.role !== "admin";

    if (needsProfileSync) {
      await ensurePublisherProfile(user);
      const service = createPublisherServiceClient();
      if (service) {
        const { data: repaired } = await service
          .from("profiles")
          .select("id, email, full_name, role, avatar_url")
          .eq("id", user.id)
          .maybeSingle();
        profile = repaired;
      }
      if (!profile) {
        const retry = await supabase
          .from("profiles")
          .select("id, email, full_name, role, avatar_url")
          .eq("id", user.id)
          .maybeSingle();
        profile = retry.data;
      }
    }
  }

  return {
    supabase,
    user,
    profile: (profile as PublisherProfile | null) ?? null,
  };
}

/** React Server Component render memoization only. Never store auth/session in Next Data Cache. */
export const getPublisherPageSession = cache(getPublisherSession);

export const getDashboardCounts = cache(async function getDashboardCounts(): Promise<PublisherDashboardCounts | null> {
  const { supabase, profile } = await getPublisherPageSession();
  if (!supabase || !profile) return null;

  // RLS-aware, stable single statement after the optional migration is approved.
  try {
    const { data, error } = await supabase.rpc("publisher_dashboard_counts");
    if (!error) return parseDashboardCounts(data);
    // Older schemas remain supported; do not suppress ACL or other provider errors.
    if (error.code !== "PGRST202" && error.code !== "42883") return null;
  } catch {
    return null;
  }

  return aggregateDashboardPages(async (after, limit) => {
    let query = supabase.from("articles").select("id,status,view_count").order("id", { ascending: true }).limit(limit);
    if (after) query = query.gt("id", after);
    const page = await query;
    if (page.error) throw new Error("Publisher dashboard counts unavailable");
    return page.data ?? [];
  });
});
