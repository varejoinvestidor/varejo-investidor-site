export const APP_ADMIN_PATH = "/admin/aplicativo";
export const APP_FEED_SETTINGS_KEY = "app_pt_feed_controls_v1";
export const APP_FEED_SETTINGS_TAG = "app-pt-feed-controls";
export const APP_FEED_ORDERS = [
  { value: "latest", label: "Mais recentes primeiro", description: "Mantém a ordem padrão do catálogo." },
  { value: "featured", label: "Destaques primeiro", description: "Prioriza artigos marcados como destaque no Publisher, mantendo todos os demais." },
  { value: "videos", label: "Vídeos primeiro", description: "Prioriza artigos com vídeo, mantendo todos os demais." },
] as const;

export type AppFeedOrder = (typeof APP_FEED_ORDERS)[number]["value"];

export function validAppFeedOrder(value: unknown): value is AppFeedOrder {
  return APP_FEED_ORDERS.some((order) => order.value === value);
}

export function appFeedOrderFromSetting(value: unknown): AppFeedOrder {
  const order = value && typeof value === "object" && "order" in value ? value.order : undefined;
  return validAppFeedOrder(order) ? order : "latest";
}

export function orderAppFeed<T extends { kind?: string; featured?: boolean }>(rows: T[], order: AppFeedOrder): T[] {
  if (order === "latest") return rows;
  const first = (row: T) => order === "featured" ? row.featured === true : row.kind === "video";
  return [...rows.filter(first), ...rows.filter((row) => !first(row))];
}

/** Mirrors the deployed app service worker's public lock-screen templates. */
export const APP_NOTICE_TEMPLATES = {
  analysis: { label: "Nova análise", title: "Varejo Investidor", body: "Abra o aplicativo para ler a nova análise.", destination: "Artigos", hash: "#artigos" },
  signal: { label: "Atualização de sinais", title: "Varejo Investidor", body: "Abra o aplicativo para conferir a atualização.", destination: "Sinais", hash: "#sinais" },
} as const;

export type AppNoticeKind = keyof typeof APP_NOTICE_TEMPLATES;
