import { UsersManager } from "../../../../src/publisher/admin/UsersManager";
import { requireUsersAdminPage } from "../../../../src/publisher/admin/requireAdminPage";
import { listProfiles } from "../../../../src/publisher/settings/actions";

export default async function AdminUsuariosPage() {
  const profile = await requireUsersAdminPage();
  const result = await listProfiles();
  if (!result.ok) return <p className="text-fall">{result.error}</p>;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h2 className="font-serif text-3xl text-paper">Usuários</h2>
      <p className="text-sm text-paper/55">Convide por e-mail ou crie usuário com senha provisória. Alterações exigem senha de administrador.</p>
      <UsersManager rows={result.data as Parameters<typeof UsersManager>[0]["rows"]} />
        <section className="admin-panel p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/75">O que cada função vê</h3>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-paper/60">
            Equipe abre a operação. Sócio vê research e governança. Líder acompanha parceiros, rewards e escritórios. Afiliado fica na visão geral, no overview e no WhatsApp. O restante aparece como bloqueado. Lastlink, corretoras e o VI Administrador continuam só com a direção.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-xs">
              <thead>
                <tr className="text-paper/45">
                  <th className="py-2 pr-3 font-medium">Área</th>
                  {ADMIN_FUNCTIONS.map((item) => (
                    <th key={item} className="px-2 py-2 font-medium">{ADMIN_FUNCTION_LABEL[item]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ADMIN_AREAS.filter((area) => area.href !== "/admin/artigos/novo").map((area) => (
                  <tr key={area.href} className="border-t border-line/10">
                    <td className="py-2 pr-3 text-paper/80">{area.group} · {area.label}</td>
                    {ADMIN_FUNCTIONS.map((item) => {
                      const open = canOpenArea(area, item, profile.role);
                      return (
                        <td key={item} className={`px-2 py-2 ${open ? "text-rise" : "text-paper/35"}`}>
                          {open ? "Aberto" : "Bloqueado"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
    </div>
  );
}
import { ADMIN_AREAS, ADMIN_FUNCTION_LABEL, ADMIN_FUNCTIONS, canOpenArea } from "../../../../src/publisher/admin/access";
