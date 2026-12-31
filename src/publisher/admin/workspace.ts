import { ADMIN_AREAS, areaForPath, canOpenArea, type AdminFunction } from "./access";
import type { PublisherRole } from "../types";

type Destination = { href: string; label: string };
type Workspace = {
  id: string;
  label: string;
  description: string;
  items: readonly Destination[];
};

const publisher = "/admin/artigos";
const partnership = "/admin/partnership";
const elite = "/admin/relatorio-elite";
const hiring = "/admin/recrutamento";
const analytics = "/admin/vi-administrador";

const link = (href: string, label: string): Destination => ({ href, label });
const product = (name: "select" | "private", brand: string) => [
  link(`/admin/${name}`, `Visão geral · ${brand}`),
  link(`/admin/${name}/perguntas`, `Perguntas · ${brand}`),
  link(`/admin/${name}/traducoes`, `Traduções · ${brand}`),
  link(`/admin/${name}/categorias`, `Categorias · ${brand}`),
  link(`/admin/${name}/relatorios`, `Relatórios · ${brand}`),
  link(`/admin/${name}/historico`, `Histórico · ${brand}`),
  link(`/admin/${name}/configuracoes`, `Configurações · ${brand}`),
];

const WORKSPACES: readonly Workspace[] = [
  { id: "editorial", label: "Publicação e conteúdo", description: "Escreva artigos, organize mídia e planeje a agenda editorial.", items: [
    link("/admin/operacoes", "Central operacional"), link(publisher, "Artigos"), link(`${publisher}/novo`, "Novo artigo"), link("/admin/agendamentos", "Agendamentos"),
    link("/admin/distribuicao", "Distribuição e acompanhamento"),
    link("/admin/midia", "Biblioteca de mídia"), link("/admin/videos", "Vídeos"), link("/admin/eventos", "Eventos"),
  ] },
  { id: "portal", label: "Vitrine de artigos", description: "Organize o fluxo público, os vídeos fixados e os relatórios de leitura.", items: [
    link(`${publisher}/configuracoes`, "Página de artigos"), link(`${publisher}/destaques`, "Histórico editorial"),
    link(`${publisher}/videos`, "Vídeos do fluxo"), link(`${publisher}/banners`, "Banners"), link(`${publisher}/relatorios`, "Relatórios dos artigos"),
  ] },
  { id: "research", label: "Research e sinais", description: "Consulte o relatório oficial do Elite e gerencie, separadamente, o cadastro do Research Desk.", items: [
    link(elite, "Relatório Elite"), link(`${elite}/desempenho`, "Desempenho e lotes"),
    link(`${partnership}/research`, "Research Desk · analistas e versões"),
  ] },
  { id: "partners", label: "Parcerias e expansão", description: "Acompanhe afiliados, solicitações, mercados e a página Partners.", items: [
    link(partnership, "Visão geral · Partnership"), link(`${partnership}/minha-operacao`, "Minha operação · prévia"), link(`${partnership}/implantacao`, "Implantação · aprovação interna"), link(`${partnership}/solicitacoes`, "Solicitações"),
    link(`${partnership}/parceiros`, "Afiliados e líderes"), link(`${partnership}/mercados`, "Mercados e países"),
    link(`${partnership}/escritorios`, "Escritórios globais"), link(`${partnership}/rewards`, "Recompensas"),
    link(`${partnership}/conteudo`, "Conteúdo da página"), link(`${partnership}/faq`, "Perguntas frequentes"),
    link(`${partnership}/relatorios`, "Relatórios de parcerias"),
    link(`${partnership}/whatsapp`, "Cadastro de canais e materiais"),
  ] },
  { id: "commissions", label: "Comercial e governança", description: "Consulte produtos, comissões, integrações e estrutura societária.", items: [
    link(`${partnership}/comissoes`, "Produtos e comissões"), link(`${partnership}/lastlink`, "Lastlink"),
    link(`${partnership}/corretoras`, "Rede de corretoras"), link(`${partnership}/societaria`, "Estrutura societária"),
    link(`${partnership}/governanca`, "Governança"),
  ] },
  { id: "products", label: "Select e Private", description: "Gerencie perguntas, traduções e histórico dos dois produtos.", items: [
    ...product("select", "Select"), ...product("private", "Private"),
  ] },
  { id: "hiring", label: "Recrutamento", description: "Acompanhe vagas, candidaturas e o banco de talentos.", items: [
    link(hiring, "Visão geral · Recrutamento"), link(`${hiring}/candidaturas`, "Candidaturas"),
    link(`${hiring}/vagas`, "Vagas"), link(`${hiring}/talentos`, "Banco de talentos"),
    link(`${hiring}/departamentos`, "Departamentos"), link(`${hiring}/paises`, "Países"), link(`${hiring}/configuracoes`, "Configurações de recrutamento"),
  ] },
  { id: "analytics", label: "Dados do site", description: "Consulte tráfego, cliques, regiões e relatórios de acesso.", items: [
    link(analytics, "Visão geral · Dados do site"), link(`${analytics}/relatorios`, "Relatórios de tráfego"),
    link(`${analytics}/paginas`, "Páginas"), link(`${analytics}/cliques`, "Cliques e CTAs"), link(`${analytics}/regioes`, "Regiões e países"), link(`${analytics}/redes-sociais`, "Redes sociais"),
    link(`${analytics}/conexoes`, "Saúde das conexões"),
  ] },
  { id: "settings", label: "Equipe e configurações", description: "Encontre categorias, tags, autores e gestão de usuários.", items: [
    link("/admin/configuracoes", "Configurações"), link("/admin/usuarios", "Usuários"), link("/admin/editorial-acessos", "Acessos editoriais de IA"),
  ] },
];

export const ADMIN_QUICK_TASKS = [
  link("/admin/operacoes", "Central operacional"),
  link(`${publisher}/novo`, "Novo artigo"),
  link("/admin/agendamentos", "Ver agendamentos"),
  link(elite, "Abrir Relatório Elite"),
  link(`${hiring}/candidaturas`, "Ver candidaturas"),
  link(analytics, "Dados do site"),
];

const CONTRIBUTOR_TOOLS = new Set([publisher, `${publisher}/novo`, "/admin/agendamentos", "/admin/midia"]);

export function adminWorkspaces(role: PublisherRole, view: AdminFunction | null): Workspace[] {
  return WORKSPACES.map((workspace) => ({
    ...workspace,
    items: workspace.items.filter(({ href }) => {
      const area = areaForPath(href);
      if (!area) return false;
      // Contributors can edit/draft and use the library; manager-only screens remain hidden.
      if (!view) return CONTRIBUTOR_TOOLS.has(href);
      return canOpenArea(area, view, role);
    }),
  })).filter((workspace) => workspace.items.length > 0);
}

export function workspaceActiveHref(pathname: string) {
  const destinations = WORKSPACES.flatMap(({ items }) => items);
  return destinations
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href ?? "/admin";
}

/** All previously registered page destinations must remain represented (except the separate overview link). */
export function missingAdminWorkspaceDestinations() {
  const listed = new Set(WORKSPACES.flatMap(({ items }) => items.map(({ href }) => href)));
  return ADMIN_AREAS.filter(({ href }) => href !== "/admin" && !listed.has(href)).map(({ href }) => href);
}
