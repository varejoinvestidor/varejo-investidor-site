import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { SELECT_FAQ_ANSWER_LOCALES } from "../../../../../src/select/faq/resolve";

export default async function SelectTranslationsPage() {
  await requireStaffPage();
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Traduções do Select</h2>
      <p className="max-w-3xl text-sm leading-7 text-paper/70">O FAQ tem perguntas e respostas disponíveis em {SELECT_FAQ_ANSWER_LOCALES.length} dos {SUPPORTED_LOCALES.length} idiomas. Textos publicados no painel continuam tendo prioridade sobre o catálogo do site.</p>
      <ul className="text-sm">{SUPPORTED_LOCALES.map((locale) => <li key={locale}>{locale} · {SELECT_FAQ_ANSWER_LOCALES.includes(locale) ? "100% do texto institucional" : "interface pronta, respostas pendentes"}</li>)}</ul>
    </div>
  );
}
