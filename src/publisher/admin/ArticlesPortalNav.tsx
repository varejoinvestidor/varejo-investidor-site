import Link from "next/link";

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

export function ArticlesPortalNav() {
  return (
    <nav className="flex flex-wrap gap-2 text-xs">
      {ITEMS.map(([href, label]) => (
        <Link key={href} href={href} className="border border-white/15 px-3 py-2 text-paper/80 hover:border-white/40">
          {label}
        </Link>
      ))}
    </nav>
  );
}
