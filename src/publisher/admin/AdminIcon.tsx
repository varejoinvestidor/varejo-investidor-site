/** A small, shared line-icon vocabulary for admin routes and actions. */
const strokes = {
  overview: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  editorial: "M13 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9l3 3v3M5 8h6M5 12h4m4 7 1-4 5-5 3 3-5 5-4 1Zm4-7 3 3",
  portal: "M3 5h18v14H3zM3 9h18M6 7h.1M9 7h.1M7 12h4v4H7zm7 0h4m-4 4h4",
  research: "M3 6h7m-5 5h5m-3 5h3m6-8v2m0 8v3m-3-11h6v8h-6zm0 3h6",
  partners: "M10 7 8 5 3 9l3 5 4 3m4-10 2-2 5 4-3 5-4 4m-5-5 4 4a2 2 0 0 0 3-3l-4-4-2 2a1.5 1.5 0 0 1-2-2l3-3h4",
  commerce: "M12 3v17M8 21h8M4 7h16M6 7l-3 6h6L6 7Zm12 0-3 6h6l-3-6Z",
  products: "m12 3 5 5-5 5-5-5 5-5Zm7 8 3 3-3 3-3-3 3-3ZM5 11l3 3-3 3-3-3 3-3Zm7 4 3 3-3 3-3-3 3-3Z",
  hiring: "M4 7h16a1 1 0 0 1 1 1v11H3V8a1 1 0 0 1 1-1Zm5 0V4h6v3M3 12a17 17 0 0 0 18 0m-9 0v3",
  analytics: "M3 3v18h18M7 17v-6m5 6V7m5 10v-8",
  settings: "M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4",
  article: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7",
  new: "M12 3H6v18h12v-7M14 7h8m-4-4v8M9 12h2m-2 4h6",
  calendar: "M3 6h18v15H3zM3 10h18M8 3v5m8-5v5m-8 6h2m4 0h2m-8 3h2",
  media: "M3 4h18v16H3zM6 16l4-4 3 3 2-2 3 3M15 8h.1",
  video: "M4 5h16v14H4zM10 9l5 3-5 3z",
  star: "m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z",
  chat: "M4 5h16v12H9l-5 4zM8 9h8m-8 4h5",
  people: "M10 15H6a3 3 0 0 0-3 3v2m18 0v-2a3 3 0 0 0-3-3h-3M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm8 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c4 4 4 14 0 18-4-4-4-14 0-18Z",
  tags: "M3 4h8l10 10-7 7L3 10V4Zm4 4h.1",
  translate: "M3 5h11M8 3v2m4 0c0 4-3 7-7 9m0-6c1 2 3 4 6 5m2 7 4-10 4 10m-7-3h6",
  history: "M4 10a8 8 0 1 1 1 7M4 5v5h5m3-2v5l3 2",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5 11 4 4",
  external: "M12 5H5v14h14v-7m-7 0 8-8m-5 0h5v5",
  logout: "M11 5H5v14h6m0-7h10m-4-4 4 4-4 4",
  app: "M8 3h8l1 1v16l-1 1H8l-1-1V4l1-1Zm2 3h4m-3 12h2",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M18 6 6 18",
} as const;

type IconName = keyof typeof strokes;

const areaIcons: Record<string, IconName> = {
  editorial: "editorial", portal: "portal", research: "research", partners: "partners",
  commissions: "commerce", products: "products", hiring: "hiring", analytics: "analytics", settings: "settings",
};

const routeIcons: Record<string, IconName> = {
  artigos: "article", novo: "new", agendamentos: "calendar", eventos: "calendar", midia: "media",
  banners: "media", videos: "video", destaques: "star", perguntas: "chat", faq: "chat",
  whatsapp: "chat", relatorios: "analytics", "relatorio-elite": "analytics", desempenho: "analytics",
  "vi-administrador": "analytics", paginas: "portal", cliques: "research", research: "research",
  partnership: "partners", parceiros: "people", usuarios: "people", talentos: "people",
  solicitacoes: "article", candidaturas: "article", mercados: "globe", escritorios: "globe",
  regioes: "globe", paises: "globe", rewards: "star", conteudo: "editorial", comissoes: "commerce",
  lastlink: "external", corretoras: "partners", societaria: "partners", governanca: "commerce",
  select: "products", private: "products", recrutamento: "hiring", vagas: "hiring", departamentos: "hiring",
  categorias: "tags", aplicativo: "app", traducoes: "translate", historico: "history", configuracoes: "settings",
};

export function adminAreaIcon(id: string): IconName {
  return areaIcons[id] ?? "overview";
}

export function adminRouteIcon(href: string): IconName {
  const [path, fragment] = href.split("#");
  if (path === "/admin") return "overview";
  return routeIcons[fragment ?? path.slice(path.lastIndexOf("/") + 1)] ?? "article";
}

export function AdminIcon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" focusable="false" className="admin-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round">
      <path d={strokes[name]} />
    </svg>
  );
}
