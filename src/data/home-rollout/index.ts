import uk from "./uk.json";
import ms from "./ms.json";
import type { LimitedWebsiteLocale } from "../../i18n/locales";

// Imports only complete native packs; no fallback to another language.
export const nativeHomePacks: Partial<Record<LimitedWebsiteLocale, typeof uk>> = { uk, ms };
