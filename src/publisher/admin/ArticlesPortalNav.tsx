import Link from "next/link";
import { AdminIcon, adminRouteIcon } from "./AdminIcon";

const ITEMS = [
  ["/admin/artigos", "Todos os artigos"],
  ["/admin/artigos/novo", "Criar artigo"],
  ["/admin/configuracoes#categorias", "Categorias"],
  ["/admin/artigos/destaques", "Artigos em destaque"],
  ["/admin/artigos/videos", "Vídeos em destaque"],
  ["/admin/artigos/banners", "Banners"],
  ["/admin/artigos/configuracoes", "Configurações da página"],
  ["/admin/artigos/relatorios", "Relatórios"],
] as const;

function ArticleToolLinks() {
  return (
    <nav aria-label="Ferramentas dos artigos" className="admin-article-nav flex flex-wrap gap-2 text-xs">
      {ITEMS.map(([href, label]) => (
        <Link key={href} href={href} className="admin-icon-label border border-white/15 px-3 py-2 text-paper/80 hover:border-white/40">
          <AdminIcon name={adminRouteIcon(href)} /><span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function ArticlesPortalNav() {
  return (
    <>
      <div className="admin-article-tools-desktop"><ArticleToolLinks /></div>
      <details className="admin-article-tools-mobile">
        <summary>Ferramentas dos artigos</summary>
        <ArticleToolLinks />
      </details>
    </>
  );
}
