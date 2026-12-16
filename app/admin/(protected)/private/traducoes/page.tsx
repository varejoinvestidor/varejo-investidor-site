import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { PRIVATE_FAQ_PT } from "../../../../../src/private/faq/catalog";
import { PRIVATE_FAQ_ANSWER_LOCALES } from "../../../../../src/private/faq/resolve";

export default async function PrivateTranslationsPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const rows = db ? (await db.from("institutional_faq_question_translations").select("language, status, needs_review, institutional_faq_questions!inner(product)").eq("institutional_faq_questions.product", "private")).data ?? [] : [];
  const total = PRIVATE_FAQ_PT.length;
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Traduções do Private</h2>
      <p className="max-w-3xl text-sm leading-7 text-paper/70">O FAQ tem perguntas e respostas disponíveis em {PRIVATE_FAQ_ANSWER_LOCALES.length} dos {SUPPORTED_LOCALES.length} idiomas. Textos publicados no painel continuam tendo prioridade sobre o catálogo do site.</p>
      <table className="w-full text-left text-sm">
        <thead className="text-paper/50"><tr><th className="py-2">Idioma</th><th>Perguntas no catálogo</th><th>Publicados no painel</th><th>Revisão</th><th>Conclusão</th></tr></thead>
        <tbody>
          {SUPPORTED_LOCALES.map((locale) => {
            const mine = rows.filter((row) => row.language === locale);
            const published = mine.filter((row) => row.status === "published").length;
            const ready = PRIVATE_FAQ_ANSWER_LOCALES.includes(locale);
            return (
              <tr key={locale} className="border-t border-white/10">
                <td className="py-2">{locale}</td>
                <td>{ready ? total : 0}</td>
                <td>{published}</td>
                <td>{mine.filter((row) => row.needs_review).length}</td>
                <td>{ready ? "100% do texto institucional" : "interface pronta, respostas pendentes"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
