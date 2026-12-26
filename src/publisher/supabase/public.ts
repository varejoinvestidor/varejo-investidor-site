import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabaseAnonKey, requireSupabaseUrl } from "../env";

const PUBLIC_SOURCE_TIMEOUT_MS = 4_500;

/** Used when refreshing a timestamped snapshot: only a direct response can renew its timestamp. */
function boundedSourceFetch(timeoutMs: number, input: RequestInfo | URL, init?: RequestInit) {
  const timeout = AbortSignal.timeout(timeoutMs);
  const caller = init?.signal ?? (input instanceof Request ? input.signal : undefined);

  return fetch(input, {
    ...init,
    cache: "no-store",
    signal: caller ? AbortSignal.any([caller, timeout]) : timeout,
  });
}

export function publicSourceFetch(input: RequestInfo | URL, init?: RequestInit) {
  return boundedSourceFetch(PUBLIC_SOURCE_TIMEOUT_MS, input, init);
}

export function optionalPublisherSourceFetch(input: RequestInfo | URL, init?: RequestInit) {
  return boundedSourceFetch(1200, input, init);
}

export function createPublisherPublicClient(options: { sourceRead?: boolean; optional?: boolean } = {}) {
  if (!isSupabaseConfigured()) return null;

  try {
    return createClient(requireSupabaseUrl(), requireSupabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
      ...(options.sourceRead || options.optional ? { global: { fetch: options.optional ? optionalPublisherSourceFetch : publicSourceFetch } } : {}),
    });
  } catch {
    // A malformed public connection is unavailable, not a successful empty query.
    return null;
  }
}
