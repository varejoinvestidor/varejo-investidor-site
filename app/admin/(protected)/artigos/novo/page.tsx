import Link from "next/link";
import { redirect } from "next/navigation";
import { createDraftArticle } from "../../../../../src/publisher/articles/actions";

async function createDraftFromForm() {
  "use server";
  const result = await createDraftArticle("pt");
  if (result.ok && result.data) redirect(`/admin/artigos/${result.data.id}`);
  redirect("/admin/artigos/novo?erro=criacao");
}

export default async function AdminNovoArtigoPage({
  searchParams,
}: {
  searchParams?: Promise<{ erro?: string }>;
}) {
  const failed = (await searchParams)?.erro === "criacao";

  return (
    <section className="mx-auto max-w-lg space-y-4 rounded-lg border border-gold/25 bg-paper/[0.04] p-6 text-paper" aria-labelledby="new-draft-title">
      <h1 id="new-draft-title" className="font-serif text-2xl">Novo artigo</h1>
      <p className="text-sm text-paper/65">Crie um rascunho em português para abrir o editor. Ele não será publicado automaticamente.</p>
      {failed && (
        <p role="alert" className="rounded border border-fall/30 bg-fall/5 p-3 text-sm">
          Não foi possível criar o rascunho. Confira sua sessão e tente novamente.
        </p>
      )}
      <form action={createDraftFromForm}>
        <button type="submit" className="rounded bg-gold px-4 py-2.5 text-sm font-bold text-ink">Criar rascunho</button>
        <Link href="/admin/artigos" className="ml-4 text-sm text-gold hover:underline">Voltar aos artigos</Link>
      </form>
    </section>
  );
}
