export type AdminNavItem = {
  href: string;
  label: string;
  description?: string;
};

/** Menu editorial / Publisher (artigos, mídia, agenda). */
export const ADMIN_PUBLISHER_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Visão geral" },
  { href: "/admin/artigos", label: "Artigos" },
  { href: "/admin/artigos/novo", label: "Novo artigo" },
  { href: "/admin/artigos/destaques", label: "Artigos em destaque" },
  { href: "/admin/artigos/videos", label: "Vídeos em destaque" },
  { href: "/admin/artigos/banners", label: "Banners dos artigos" },
  { href: "/admin/artigos/configuracoes", label: "Página de artigos" },
  { href: "/admin/artigos/relatorios", label: "Relatórios dos artigos" },
  { href: "/admin/videos", label: "Vídeo", description: "YouTube vertical ou horizontal" },
  { href: "/admin/midia", label: "Biblioteca de mídia" },
  { href: "/admin/agendamentos", label: "Agendamentos" },
  { href: "/admin/eventos", label: "Eventos", description: "Lista prioritária /eventos" },
];

/** Taxonomia e perfis, agrupados em /admin/configuracoes. */
export const ADMIN_CONFIG_TAXONOMY_NAV: AdminNavItem[] = [
  { href: "/admin/configuracoes#categorias", label: "Categorias" },
  { href: "/admin/configuracoes#tags", label: "Tags" },
  { href: "/admin/configuracoes#autores", label: "Autores" },
];

/** VI Research, desk Elite e relatórios de performance. */
export const ADMIN_RESEARCH_NAV: AdminNavItem[] = [
  { href: "/admin/relatorio-elite", label: "Relatório Elite", description: "Registro oficial de sinais e resultados" },
  { href: "/admin/relatorio-elite/desempenho", label: "Desempenho & lotes", description: "KPIs e consolidado" },
];

/** Partnership, expansão comercial. Visível para admin e editor. */
export const ADMIN_PARTNERSHIP_NAV: AdminNavItem[] = [
  { href: "/admin/partnership", label: "Visão geral" },
  { href: "/admin/partnership/parceiros", label: "Afiliados e líderes" },
  { href: "/admin/partnership/solicitacoes", label: "Solicitações" },
  { href: "/admin/partnership/mercados", label: "Mercados e países" },
  { href: "/admin/partnership/comissoes", label: "Produtos e comissões" },
  { href: "/admin/partnership/escritorios", label: "Global Offices" },
  { href: "/admin/partnership/rewards", label: "Rewards" },
  { href: "/admin/partnership/conteudo", label: "Conteúdo da página" },
  { href: "/admin/partnership/faq", label: "Perguntas frequentes" },
  { href: "/admin/partnership/relatorios", label: "Relatórios" },
  { href: "/admin/partnership/societaria", label: "Estrutura societária" },
  { href: "/admin/partnership/whatsapp", label: "Cadastro de canais e materiais" },
  { href: "/admin/partnership/lastlink", label: "Lastlink" },
  { href: "/admin/partnership/research", label: "Research Desk · analistas e versões" },
  { href: "/admin/partnership/corretoras", label: "Brokerage Network" },
  { href: "/admin/partnership/governanca", label: "Governança" },
];

/** VI Administrador, analytics do site público (somente role admin). */
export const ADMIN_ANALYTICS_NAV: AdminNavItem[] = [
  { href: "/admin/vi-administrador", label: "Visão geral", description: "KPIs e tendências" },
  { href: "/admin/vi-administrador/paginas", label: "Páginas", description: "URLs mais vistas" },
  { href: "/admin/vi-administrador/cliques", label: "Cliques & CTAs", description: "Botões e campanhas" },
  { href: "/admin/vi-administrador/relatorios", label: "Relatórios", description: "Diário, semanal, mensal" },
];

/** Recrutamento. Admin sempre. Editor até existir uma lista de responsáveis. */
export const ADMIN_CAREERS_NAV: AdminNavItem[] = [
  { href: "/admin/recrutamento", label: "Visão geral" },
  { href: "/admin/recrutamento/vagas", label: "Vagas" },
  { href: "/admin/recrutamento/candidaturas", label: "Candidaturas" },
  { href: "/admin/recrutamento/talentos", label: "Banco de talentos" },
  { href: "/admin/recrutamento/departamentos", label: "Departamentos" },
  { href: "/admin/recrutamento/paises", label: "Países" },
  { href: "/admin/recrutamento/configuracoes", label: "Configurações" },
];
export const ADMIN_NAV: AdminNavItem[] = [...ADMIN_PUBLISHER_NAV, ...ADMIN_RESEARCH_NAV];

/** Rodapé da sidebar (perfil + gestão). */
export const ADMIN_FOOTER_NAV: AdminNavItem[] = [
  { href: "/admin/usuarios", label: "Usuários" },
  { href: "/admin/configuracoes", label: "Configurações" },
];
