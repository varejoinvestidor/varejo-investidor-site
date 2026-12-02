import { applyRetentionAction, saveSettingsAction } from "../../../../../src/careers/actions";
import { requireCareersAccess } from "../../../../../src/careers/guard";
import { getSettings } from "../../../../../src/careers/queries";

export default async function ConfiguracoesRecrutamentoPage() {
  const { profile } = await requireCareersAccess();
  if (profile.role !== "admin") {
    return <p className="text-sm text-paper/70">Somente a direção altera as configurações de recrutamento.</p>;
  }
  const settings = await getSettings();
  return (
    <div className="max-w-xl space-y-6">
      <h2 className="font-serif text-3xl text-paper">Configurações</h2>
      <form action={saveSettingsAction} className="space-y-3">
        <label className="block text-sm">Retenção em dias
          <input name="retention_days" type="number" min={30} defaultValue={settings.retention_days} className="mt-1 w-full bg-transparent" />
        </label>
        <label className="block text-sm">E-mail interno de aviso
          <input name="notify_email" type="email" defaultValue={settings.notify_email ?? ""} className="mt-1 w-full bg-transparent" />
        </label>
        <fieldset>
          <legend className="text-xs uppercase">Campos obrigatórios padrão</legend>
          {["full_name", "email", "phone", "residence_country", "city", "languages", "experience", "availability", "presentation", "resume", "privacy", "linkedin", "portfolio", "salary"].map((key) => (
            <label key={key} className="mt-1 flex items-center gap-2 text-sm">
              <input type="checkbox" name="required_fields" value={key} defaultChecked={(settings.required_fields ?? []).includes(key) || (settings.required_fields?.length === 0 && ["full_name", "email", "phone", "residence_country", "city", "languages", "experience", "availability", "presentation", "resume", "privacy"].includes(key))} />
              {key}
            </label>
          ))}
        </fieldset>
        <label className="block text-sm">Incluir responsável pelo e-mail do perfil
          <input name="recruiter_email" type="email" className="mt-1 w-full bg-transparent" placeholder="editor@empresa.com" />
        </label>
        <button className="rounded bg-[#0f8f56] px-4 py-2 text-sm font-bold text-white">Salvar</button>
      </form>
      <form action={applyRetentionAction}>
        <button className="text-xs uppercase text-[#ff8d7a]">Aplicar retenção e anonimizar dados vencidos</button>
      </form>
      <p className="text-xs leading-6 text-paper/50">
        Currículos ficam em bucket privado. O acesso público não lista candidaturas. Confirmação por e-mail só sai se RESEND_API_KEY e CAREERS_FROM_EMAIL estiverem configurados.
      </p>
    </div>
  );
}
