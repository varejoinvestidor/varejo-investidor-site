import "server-only";
import { createPublisherServerClient } from "../../publisher/supabase/server";

export type AffiliateWorkspace = {
  name: string; country: string; locale: string; kit_released: boolean;
  steps: { step_id: string; submitted_at: string | null; verified_at: string | null }[];
};

/** User-scoped RPC only. Never use the service role in a member route. */
export async function loadAffiliateWorkspace(claim = false): Promise<AffiliateWorkspace | null> {
  const client = createPublisherServerClient();
  if (!client) return null;
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user?.id || !user.email_confirmed_at) return null;
  if (claim) await client.rpc("affiliate_portal_claim");
  const { data, error: workspaceError } = await client.rpc("affiliate_portal_my_workspace");
  if (workspaceError || !data || typeof data.name !== "string" || !Array.isArray(data.steps)) return null;
  return { name: data.name, country: data.country, locale: data.locale, kit_released: data.kit_released === true,
    steps: data.steps.map((s: AffiliateWorkspace["steps"][number]) => ({ step_id: s.step_id, submitted_at: s.submitted_at, verified_at: s.verified_at })) };
}
export type AffiliateTicket={id:string;category:string;summary:string;state:string;created_at:string};
export async function loadMyTickets():Promise<AffiliateTicket[]|null>{
  const client=createPublisherServerClient();if(!client)return null;
  const {data:{user},error}=await client.auth.getUser();
  if(error||!user?.email_confirmed_at)return null;
  const r=await client.rpc("affiliate_portal_my_tickets");if(r.error||!Array.isArray(r.data))return null;
  return r.data as AffiliateTicket[];
}
export type AffiliateNetwork={network:string;public_url:string;updated_at:string};
export async function loadMyNetworks():Promise<AffiliateNetwork[]|null>{
  const client=createPublisherServerClient();if(!client)return null;
  const {data:{user},error}=await client.auth.getUser();if(error||!user?.email_confirmed_at)return null;
  const r=await client.rpc("affiliate_portal_my_networks");if(r.error||!Array.isArray(r.data))return null;
  return r.data as AffiliateNetwork[];
}
