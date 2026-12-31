import type { PublisherRole } from "../types";

/** Funções comerciais do Varejo Admin. Equipe é o time interno. */
export type AdminFunction = "equipe" | "socio" | "lider" | "afiliado";

export const ADMIN_FUNCTIONS: AdminFunction[] = ["equipe", "afiliado", "lider", "socio"];

export const ADMIN_FUNCTION_LABEL: Record<AdminFunction, string> = {
  equipe: "Equipe",
  afiliado: "Afiliado",
  lider: "Líder",
  socio: "Sócio",
};

export const ADMIN_PREVIEW_COOKIE = "vi_admin_preview";

const RANK: Record<AdminFunction, number> = {
  afiliado: 1,
  lider: 2,
  socio: 3,
  equipe: 4,
};

export type AdminArea = {
  href: string;
  label: string;
  group: "Publisher" | "VI Research" | "Partnership" | "Private" | "Select" | "VI Administrador" | "Recrutamento" | "Conta";
  /** Função mínima que abre a área. */
  min: AdminFunction;
  /** Continua fechado para editor. Só a direção (admin) abre. */
  directionOnly?: boolean;
};

export const ADMIN_AREAS: AdminArea[] = [
  { href: "/admin", label: "Visão geral", group: "Publisher", min: "afiliado" },
  { href: "/admin/operacoes", label: "Central operacional", group: "Publisher", min: "equipe", directionOnly: true },
  { href: "/admin/artigos", label: "Artigos", group: "Publisher", min: "equipe" },
  { href: "/admin/artigos/novo", label: "Novo artigo", group: "Publisher", min: "equipe" },
  { href: "/admin/artigos/destaques", label: "Artigos em destaque", group: "Publisher", min: "equipe" },
  { href: "/admin/artigos/videos", label: "Vídeos em destaque", group: "Publisher", min: "equipe" },
  { href: "/admin/artigos/banners", label: "Banners dos artigos", group: "Publisher", min: "equipe" },
  { href: "/admin/artigos/configuracoes", label: "Página de artigos", group: "Publisher", min: "equipe" },
  { href: "/admin/artigos/relatorios", label: "Relatórios dos artigos", group: "Publisher", min: "equipe" },
  { href: "/admin/videos", label: "Vídeo", group: "Publisher", min: "equipe" },
  { href: "/admin/midia", label: "Biblioteca de mídia", group: "Publisher", min: "equipe" },
  { href: "/admin/agendamentos", label: "Agendamentos", group: "Publisher", min: "equipe" },
  { href: "/admin/distribuicao", label: "Distribuição e acompanhamento", group: "Publisher", min: "equipe", directionOnly: true },
  { href: "/admin/eventos", label: "Eventos", group: "Publisher", min: "equipe" },
  { href: "/admin/relatorio-elite", label: "Relatório Elite", group: "VI Research", min: "socio" },
  { href: "/admin/relatorio-elite/desempenho", label: "Desempenho & lotes", group: "VI Research", min: "socio" },
  { href: "/admin/partnership", label: "Visão geral", group: "Partnership", min: "afiliado" },
  { href: "/admin/partnership/minha-operacao", label: "Minha operação · prévia", group: "Partnership", min: "afiliado" },
  { href: "/admin/partnership/implantacao", label: "Implantação · aprovação interna", group: "Partnership", min: "equipe", directionOnly: true },
  { href: "/admin/partnership/parceiros", label: "Afiliados e líderes", group: "Partnership", min: "lider", directionOnly: true },
  { href: "/admin/partnership/solicitacoes", label: "Solicitações", group: "Partnership", min: "lider" },
  { href: "/admin/partnership/mercados", label: "Mercados e países", group: "Partnership", min: "lider" },
  { href: "/admin/partnership/comissoes", label: "Produtos e comissões", group: "Partnership", min: "equipe", directionOnly: true },
  { href: "/admin/partnership/conteudo", label: "Conteúdo da página", group: "Partnership", min: "equipe" },
  { href: "/admin/partnership/faq", label: "Perguntas frequentes", group: "Partnership", min: "equipe" },
  { href: "/admin/partnership/relatorios", label: "Relatórios", group: "Partnership", min: "lider" },
  { href: "/admin/partnership/societaria", label: "Estrutura societária", group: "Partnership", min: "equipe", directionOnly: true },
  { href: "/admin/partnership/whatsapp", label: "Cadastro de canais e materiais", group: "Partnership", min: "equipe" },
  { href: "/admin/partnership/lastlink", label: "Lastlink", group: "Partnership", min: "equipe", directionOnly: true },
  { href: "/admin/partnership/rewards", label: "Rewards", group: "Partnership", min: "lider" },
  { href: "/admin/partnership/research", label: "Research Desk · analistas e versões", group: "Partnership", min: "socio" },
  { href: "/admin/partnership/escritorios", label: "Global Offices", group: "Partnership", min: "lider" },
  { href: "/admin/partnership/corretoras", label: "Brokerage Network", group: "Partnership", min: "equipe", directionOnly: true },
  { href: "/admin/partnership/governanca", label: "Equity & Governance", group: "Partnership", min: "socio", directionOnly: true },
  { href: "/admin/vi-administrador", label: "Visão geral", group: "VI Administrador", min: "equipe", directionOnly: true },
  { href: "/admin/vi-administrador/paginas", label: "Páginas", group: "VI Administrador", min: "equipe", directionOnly: true },
  { href: "/admin/vi-administrador/cliques", label: "Cliques & CTAs", group: "VI Administrador", min: "equipe", directionOnly: true },
  { href: "/admin/vi-administrador/relatorios", label: "Relatórios", group: "VI Administrador", min: "equipe", directionOnly: true },
  { href: "/admin/vi-administrador/redes-sociais", label: "Redes sociais", group: "VI Administrador", min: "equipe", directionOnly: true },
  { href: "/admin/vi-administrador/conexoes", label: "Saúde das conexões", group: "VI Administrador", min: "equipe", directionOnly: true },
  { href: "/admin/select", label: "Visão geral", group: "Select", min: "equipe" },
  { href: "/admin/select/perguntas", label: "Perguntas frequentes", group: "Select", min: "equipe" },
  { href: "/admin/select/categorias", label: "Categorias", group: "Select", min: "equipe" },
  { href: "/admin/select/traducoes", label: "Traduções", group: "Select", min: "equipe" },
  { href: "/admin/select/configuracoes", label: "Configurações", group: "Select", min: "equipe" },
  { href: "/admin/select/relatorios", label: "Relatórios", group: "Select", min: "equipe" },
  { href: "/admin/select/historico", label: "Histórico", group: "Select", min: "equipe" },
  { href: "/admin/private", label: "Visão geral", group: "Private", min: "equipe" },
  { href: "/admin/private/perguntas", label: "Perguntas frequentes", group: "Private", min: "equipe" },
  { href: "/admin/private/categorias", label: "Categorias", group: "Private", min: "equipe" },
  { href: "/admin/private/traducoes", label: "Traduções", group: "Private", min: "equipe" },
  { href: "/admin/private/configuracoes", label: "Configurações", group: "Private", min: "equipe" },
  { href: "/admin/private/relatorios", label: "Relatórios", group: "Private", min: "equipe" },
  { href: "/admin/private/historico", label: "Histórico", group: "Private", min: "equipe" },
  { href: "/admin/recrutamento", label: "Visão geral", group: "Recrutamento", min: "equipe" },
  { href: "/admin/recrutamento/vagas", label: "Vagas", group: "Recrutamento", min: "equipe" },
  { href: "/admin/recrutamento/candidaturas", label: "Candidaturas", group: "Recrutamento", min: "equipe" },
  { href: "/admin/recrutamento/talentos", label: "Banco de talentos", group: "Recrutamento", min: "equipe" },
  { href: "/admin/recrutamento/departamentos", label: "Departamentos", group: "Recrutamento", min: "equipe" },
  { href: "/admin/recrutamento/paises", label: "Países", group: "Recrutamento", min: "equipe" },
  { href: "/admin/recrutamento/configuracoes", label: "Configurações", group: "Recrutamento", min: "equipe", directionOnly: true },
  { href: "/admin/editorial-acessos", label: "Acessos editoriais de IA", group: "Conta", min: "equipe", directionOnly: true },
  { href: "/admin/usuarios", label: "Usuários", group: "Conta", min: "equipe", directionOnly: true },
  { href: "/admin/configuracoes", label: "Configurações", group: "Conta", min: "equipe" },
];

export function isAdminFunction(value: string | undefined | null): value is AdminFunction {
  return value === "equipe" || value === "afiliado" || value === "lider" || value === "socio";
}

export function areaForPath(pathname: string): AdminArea | null {
  const path = pathname.split("?")[0] || "/";
  if (path === "/admin/acesso-bloqueado") return null;
  const matches = ADMIN_AREAS.filter((area) => path === area.href || (area.href !== "/admin" && path.startsWith(`${area.href}/`)));
  matches.sort((a, b) => b.href.length - a.href.length);
  return matches[0] ?? null;
}

export function canOpenArea(area: AdminArea, view: AdminFunction, role: PublisherRole) {
  if (area.directionOnly && role !== "admin") return false;
  return RANK[view] >= RANK[area.min];
}

/** A prévia só reduz o que a equipe já pode ver. Não concede acesso. */
export function effectiveAdminFunction(role: PublisherRole, preview: string | undefined | null): AdminFunction | null {
  if (role !== "admin" && role !== "editor") return null;
  if (!isAdminFunction(preview) || preview === "equipe") return "equipe";
  return preview;
}

export function accessDecision(pathname: string, role: PublisherRole, preview: string | undefined | null) {
  const area = areaForPath(pathname);
  if (!area) return { allowed: true as const, area: null, view: effectiveAdminFunction(role, preview) };
  const view = effectiveAdminFunction(role, preview);
  if (!view) return { allowed: true as const, area, view };
  if (canOpenArea(area, view, role)) return { allowed: true as const, area, view };
  const required: AdminFunction = area.directionOnly && role !== "admin" ? "equipe" : area.min;
  return {
    allowed: false as const,
    area,
    view,
    required,
    directionOnly: Boolean(area.directionOnly && role !== "admin"),
  };
}
