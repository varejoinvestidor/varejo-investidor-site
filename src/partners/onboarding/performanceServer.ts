import "server-only";
import {createPublisherServerClient} from "../../publisher/supabase/server";
import type {Performance} from "./performance";
export async function loadPerformance():Promise<Performance|null>{
 const c=createPublisherServerClient();if(!c)return null;
 const {data:{user},error}=await c.auth.getUser();if(error||!user?.email_confirmed_at)return null;
 const r=await c.rpc("affiliate_portal_my_performance");
 if(r.error||!r.data||!Array.isArray(r.data.networks)||!Array.isArray(r.data.sales))return null;
 return {networks:r.data.networks,sales:r.data.sales} as Performance;
}
