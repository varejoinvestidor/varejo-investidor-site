import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, requireSupabaseAnonKey, requireSupabaseUrl } from "../env";

export async function refreshPublisherSession(request: NextRequest, response: NextResponse) {
  if (!isSupabaseConfigured()) return response;

  const url = requireSupabaseUrl();
  // Public requests and scheduled jobs do not have a browser session to
  // refresh. Keep the protected pages' own identity/role checks intact.
  const tokenKey = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
  const hasSessionCookie = request.cookies.getAll().some(({ name }) =>
    name === tokenKey || name.startsWith(`${tokenKey}.`),
  );
  if (!hasSessionCookie) return response;

  const supabase = createServerClient(url, requireSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  await supabase.auth.getUser();
  return response;
}
