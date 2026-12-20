import "server-only";
import { createPublisherServiceClient } from "../publisher/supabase/service";

/** Public projection authorized for this ordinal only; never select other private fields. */
export async function readLatestOfficialSignalNumber(): Promise<number | undefined> {
  try {
    const client = createPublisherServiceClient();
    if (!client) return undefined;
    const { data, error } = await client.from("elite_operations")
      .select("signal_number").gt("signal_number", 0)
      .order("signal_number", { ascending: false }).limit(1)
      .abortSignal(AbortSignal.timeout(3000)).maybeSingle();
    const number = data?.signal_number;
    return !error && typeof number === "number" && Number.isSafeInteger(number) && number > 0 ? number : undefined;
  } catch {
    return undefined;
  }
}
