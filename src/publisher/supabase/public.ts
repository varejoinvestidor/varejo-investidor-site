import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabaseAnonKey, requireSupabaseUrl } from "../env";

const PUBLIC_SOURCE_TIMEOUT_MS = 4_500;

/** Used when refreshing a timestamped snapshot: only a direct response can renew its timestamp. */
export function publicSourceFetch(input: RequestInfo | URL, init?: RequestInit) {
  const timeout = AbortSignal.timeout(PUBLIC_SOURCE_TIMEOUT_MS);
  const caller = init?.signal ?? (input instanceof Request ? input.signal : undefined);

  return fetch(input, {
    ...init,
    cache: "no-store",
    signal: caller ? AbortSignal.any([caller, timeout]) : timeout,
  });
}

export function createPublisherPublicClient(options: { sourceRead?: boolean } = {}) {
  if (!isSupabaseConfigured()) return null;

  try {
    return createClient(requireSupabaseUrl(), requireSupabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
      ...(options.sourceRead ? { global: { fetch: publicSourceFetch } } : {}),
    });
  } catch {
    // A malformed public connection is unavailable, not a successful empty query.
    return null;
  }
}
