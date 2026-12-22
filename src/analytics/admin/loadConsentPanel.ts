import { cache } from "react";
import { createPublisherServiceClient } from "../../publisher/supabase/service";
import { readConsentPanel, type ConsentRpc } from "./consentPanelData";

// Request-scoped memoization, nowhere exposed to the browser as an API.
// The caller must have passed the existing Admin authorization guard.
export const loadConsentPanel = cache(async (period: string | undefined) => {
  const admin = createPublisherServiceClient();
  const rpc: ConsentRpc|null = admin ? (name,args) => admin.rpc(name,args) : null;
  return readConsentPanel(period,rpc);
});
