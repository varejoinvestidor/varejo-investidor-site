import "server-only";
import { unstable_cache } from "next/cache";
import { createPublisherServiceClient } from "../publisher/supabase/service";
import { APP_FEED_SETTINGS_KEY, APP_FEED_SETTINGS_TAG, appFeedOrderFromSetting, type AppFeedOrder } from "./controlModel";

export function appFeedReadConfigured() {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

const readAppFeedOrder = unstable_cache(async (): Promise<AppFeedOrder> => {
  const service = createPublisherServiceClient();
  if (!service) return "latest";
  const { data, error } = await service.from("site_settings").select("value").eq("key", APP_FEED_SETTINGS_KEY).maybeSingle();
  if (error) throw new Error("App feed settings unavailable");
  return appFeedOrderFromSetting(data?.value);
}, [APP_FEED_SETTINGS_TAG], { revalidate: 300, tags: [APP_FEED_SETTINGS_TAG] });

export async function publicAppFeedOrder(): Promise<AppFeedOrder> {
  try {
    return await readAppFeedOrder();
  } catch {
    return "latest";
  }
}
