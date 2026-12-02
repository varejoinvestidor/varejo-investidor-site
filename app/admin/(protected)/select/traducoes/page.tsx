import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { SELECT_FAQ_ANSWER_LOCALES } from "../../../../../src/select/faq/resolve";

export default async function SelectTranslationsPage() {
  await requireStaffPage();
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Traduções do Select</h2>
      <p className="max-w-3xl text-sm leading-7 text-paper/70">A interface existe nos {SUPPORTED_LOCALES.length} idiomas do projeto. As respostas completas estão prontas em português, inglês e espanhol. Nos demais idiomas, a página usa o inglês até uma tradução aprovada.</p>
      <ul className="text-sm">{SUPPORTED_LOCALES.map((locale) => <li key={locale}>{locale} · {SELECT_FAQ_ANSWER_LOCALES.includes(locale) ? "100% do texto institucional" : "interface pronta, respostas pendentes"}</li>)}</ul>
    </div>
  );
}
