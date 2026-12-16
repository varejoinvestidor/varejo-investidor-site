import Link from "next/link";
import { requireStaffPage } from "../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { SUPPORTED_LOCALES } from "../../../../src/i18n/locales";
import { SELECT_FAQ_ANSWER_LOCALES } from "../../../../src/select/faq/resolve";

export default async function SelectFaqOverviewPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const questions = db ? await db.from("institutional_faq_questions").select("id", { count: "exact", head: true }).eq("product", "select") : null;
  const rows = db ? (await db.from("institutional_faq_question_translations").select("language, status, needs_review, question_id")).data ?? [] : [];
  const ids = new Set((db ? (await db.from("institutional_faq_questions").select("id").eq("product", "select")).data ?? [] : []).map((row) => row.id));
  const mine = rows.filter((row) => ids.has(row.question_id));
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Select · perguntas frequentes</h2>
      <p className="max-w-3xl text-sm leading-7 text-paper/70">Os parâmetros comerciais continuam os da página Select: R$ 250.000, US$ 50.000, taxa de 0,70% ao ano, referência de 14% apenas para a performance e 30% sobre o excedente. O Private não é alterado. O 14% não é rentabilidade garantida.</p>
      <p className="text-sm">Perguntas cadastradas: {questions?.count ?? 0}</p>
      <div className="flex flex-wrap gap-3 text-sm">
        {["perguntas", "categorias", "traducoes", "relatorios", "historico", "configuracoes"].map((item) => (
          <Link key={item} href={`/admin/select/${item}`} className="border border-white/15 px-3 py-2">{item}</Link>
        ))}
      </div>
      <ul className="grid gap-2 text-sm md:grid-cols-2">
        {SUPPORTED_LOCALES.map((locale) => {
          const language = mine.filter((row) => row.language === locale);
          return <li key={locale} className="border border-white/10 px-3 py-2">{locale} · {language.filter((row) => row.status === "published").length} publicadas · {SELECT_FAQ_ANSWER_LOCALES.includes(locale) ? "texto institucional pronto" : "respostas pendentes"}</li>;
        })}
      </ul>
    </div>
  );
}
