import Link from "next/link";
import {requirePartnershipRestrictedPage} from "../../../../../src/publisher/admin/requireAdminPage";
import {lastlinkConfigured} from "../../../../../src/partnership/lastlink/client";
export const dynamic="force-dynamic";
export default async function Page(){
 await requirePartnershipRestrictedPage();
 return <main className="space-y-6"><h1 className="font-serif text-3xl">Lastlink | Inteligência comercial</h1>
 <p>Somente indicadores necessários à direção. Os dados de identificação de clientes permanecem na Lastlink. Não há sincronização automática de dados pessoais, nem pagamento ou alteração de comissões.</p>
 <section className="admin-panel p-4"><p>Credencial de consulta no servidor: {lastlinkConfigured()?"configurada":"ausente"}</p><p>Importação de cobranças e webhooks legados: desativada. Histórico existente preservado, sem exibição de dados individuais.</p></section>
 <div className="grid gap-4 md:grid-cols-2"><Link className="admin-panel p-5" href="/admin/partnership/lastlink/relatorio">Painel completo: aquisição, receita, renovações, assinaturas e coortes</Link><Link className="admin-panel p-5" href="/admin/partnership/lastlink/assinaturas">Assinaturas: totais por situação, produto e recorrência</Link><Link className="admin-panel p-5" href="/admin/partnership/lastlink/afiliados">Afiliados: retrato sem e-mails, por produto e condições históricas</Link><Link className="admin-panel p-5" href="/admin/partnership/implantacao">Cadastro e aprovação interna de parceiros</Link></div>
 <p className="text-xs text-paper/65">Para consultar identificação, contato ou documento do cliente, use a interface autenticada da <a className="underline" href="https://lastlink.com">Lastlink</a>. Não copie essas informações para o Admin.</p></main>
}
