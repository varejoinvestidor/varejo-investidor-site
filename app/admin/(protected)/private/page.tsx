import Link from "next/link";
import { requireStaffPage } from "../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { SUPPORTED_LOCALES } from "../../../../src/i18n/locales";
import { PRIVATE_FAQ_ANSWER_LOCALES } from "../../../../src/private/faq/resolve";

export default async function PrivateFaqOverviewPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const questions = db ? await db.from("institutional_faq_questions").select("id, status, editorial_status", { count: "exact" }).eq("product", "private") : null;
  const translations = db ? await db.from("institutional_faq_question_translations").select("language, status, needs_review") : null;
  const rows = translations?.data ?? [];
  const byLocale = SUPPORTED_LOCALES.map((locale) => {
    const mine = rows.filter((row) => row.language === locale);
    const published = mine.filter((row) => row.status === "published").length;
    return { locale, total: mine.length, published, review: mine.filter((row) => row.needs_review).length, ready: PRIVATE_FAQ_ANSWER_LOCALES.includes(locale) };
  });
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Private · perguntas frequentes</h2>
      <p className="max-w-3xl text-sm leading-7 text-paper/70">Apenas perguntas publicadas aparecem no site. Se não houver tradução cadastrada no idioma, o catálogo institucional pode complementá-la. Traduções em rascunho, desativadas ou sinalizadas para revisão não aparecem. Select e Private não compartilham perguntas. As condições comerciais do Private continuam individuais e não herdam taxas do Select.</p>
      <p className="text-sm">Perguntas cadastradas: {questions?.count ?? 0}</p>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/admin/private/perguntas" className="border border-white/15 px-3 py-2">Perguntas</Link>
        <Link href="/admin/private/categorias" className="border border-white/15 px-3 py-2">Categorias</Link>
        <Link href="/admin/private/traducoes" className="border border-white/15 px-3 py-2">Traduções</Link>
        <Link href="/admin/private/relatorios" className="border border-white/15 px-3 py-2">Relatórios</Link>
        <Link href="/admin/private/historico" className="border border-white/15 px-3 py-2">Histórico</Link>
        <Link href="/admin/private/configuracoes" className="border border-white/15 px-3 py-2">Configurações</Link>
      </div>
      <ul className="grid gap-2 text-sm md:grid-cols-2">
        {byLocale.map((row) => (
          <li key={row.locale} className="border border-white/10 px-3 py-2">{row.locale} · {row.published} publicadas · {row.review} em revisão · {row.ready ? "texto institucional pronto" : "tradução das respostas pendente"}</li>
        ))}
      </ul>
    </div>
  );
}
