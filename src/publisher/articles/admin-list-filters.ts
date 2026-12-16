import { isSupportedLocale } from "../../i18n/locales";

const statuses = ["draft", "review", "scheduled", "published", "archived"] as const;
const sorts = ["updated", "published", "views", "views-asc"] as const;
const media = ["none", "horizontal", "vertical"] as const;
export const ARTICLE_PAGE_SIZE = 50;

function pick<T extends string>(values: readonly T[], value: unknown): T | undefined {
  return typeof value === "string" && values.includes(value as T) ? value as T : undefined;
}

function nonnegativeInt(value: unknown, limit: number) {
  if (typeof value !== "string" || !/^\d{1,10}$/.test(value)) return undefined;
  const number = Number(value);
  return number <= limit ? number : undefined;
}

export function parseAdminArticleFilters(params: Record<string, unknown> = {}) {
  const category = typeof params.category === "string" && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(params.category) ? params.category : undefined;
  return {
    status: pick(statuses, params.status),
    sort: pick(sorts, params.sort) ?? "updated",
    video: pick(media, params.video),
    language: typeof params.language === "string" && isSupportedLocale(params.language) ? params.language : undefined,
    category_id: category,
    q: typeof params.q === "string" ? params.q.trim().slice(0, 80) : undefined,
    minViews: nonnegativeInt(params.minViews, 2147483647),
    page: Math.max(1, nonnegativeInt(params.page, 10000) ?? 1),
  };
}
