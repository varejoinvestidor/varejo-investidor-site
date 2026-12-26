"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getPublisherArticlePath } from "../public/paths";
import { deleteArticle, type ArticleListItem } from "../articles/actions";
import { STATUS_BADGE, STATUS_LABELS } from "../articles/labels";
import type { ArticleStatus } from "../types";
import { AdminPasswordDialog } from "./AdminPasswordDialog";

type Props = {
  items: ArticleListItem[];
  isAdmin: boolean;
};

function CopyArticleLink({ item }: { item: ArticleListItem }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const published = item.status === "published";
  const label = !published ? "Disponível após publicação" : state === "copied" ? "Link copiado" : state === "error" ? "Não foi possível copiar. Tente novamente." : "Copiar link do artigo";

  async function copyLink() {
    try {
      const url = new URL(getPublisherArticlePath(item.language, item.slug), window.location.origin);
      await navigator.clipboard.writeText(url.href);
      setState("copied");
    } catch {
      setState("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2500);
  }

  return (
    <>
      <button type="button" disabled={!published} onClick={copyLink} title={label} aria-label={label}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded text-lg transition hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-30">
        <span aria-hidden="true">{state === "copied" ? "✅" : state === "error" ? "⚠️" : "🔗"}</span>
      </button>
      <span className="sr-only" role="status">{state !== "idle" ? label : ""}</span>
    </>
  );
}

export function ArticleListTable({ items, isAdmin }: Props) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);

  function requestDelete(id: string) {
    setPendingId(id);
    setPasswordOpen(true);
  }

  async function confirmDelete(password: string) {
    if (!pendingId) return;
    const result = await deleteArticle(pendingId, password);
    if (!result.ok) {
      alert(result.error);
      return;
    }
    setPasswordOpen(false);
    setPendingId(null);
    router.refresh();
  }

  return (
    <>
      <ul aria-label="Artigos" className="min-w-0 divide-y divide-line/15 lg:hidden">
        {items.map((item) => (
          <li key={item.id} className="min-w-0 space-y-3 p-3">
            <Link href={`/admin/artigos/${item.id}`} className="block min-h-[44px] break-words font-semibold text-paper hover:underline">
              {item.title}
            </Link>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <div><dt className="text-paper/70">Status</dt><dd>{STATUS_LABELS[item.status as ArticleStatus]}</dd></div>
              <div><dt className="text-paper/70">Idioma</dt><dd className="uppercase">{item.language}</dd></div>
              <div><dt className="text-paper/70">Vídeo</dt><dd>{[item.has_video_horizontal && "16:9", item.has_video_vertical && "9:16"].filter(Boolean).join(" · ") || "Sem vídeo"}</dd></div>
              <div><dt className="text-paper/70">Visualizações</dt><dd>{item.view_count.toLocaleString("pt-BR")}</dd></div>
              <div className="min-w-0 break-words"><dt className="text-paper/70">Categoria</dt><dd>{item.category_name ?? "Não informada"}</dd></div>
              <div className="min-w-0 break-words"><dt className="text-paper/70">Autor</dt><dd>{item.author_name ?? "Não informado"}</dd></div>
              <div className="col-span-2"><dt className="text-paper/70">Atualizado</dt><dd>{new Date(item.updated_at).toLocaleString("pt-BR")}</dd></div>
            </dl>
            <div className="admin-article-mobile-actions flex flex-wrap items-center gap-3">
              <CopyArticleLink item={item} />
              {isAdmin ? <button type="button" onClick={() => requestDelete(item.id)} className="min-h-[44px] px-2 text-sm text-fall hover:underline">Excluir</button> : null}
            </div>
          </li>
        ))}
        {!items.length ? <li className="p-4 text-sm text-paper/70">Nenhum artigo encontrado.</li> : null}
      </ul>
      <table className="hidden w-full min-w-[720px] text-left text-sm lg:table">
        <thead className="border-b border-line/10 text-xs font-bold uppercase tracking-wider text-paper/60">
          <tr>
            <th className="px-4 py-3">Título</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Vídeo</th>
            <th className="px-4 py-3" title="Visualizações registradas acumuladas; a coleta vigente exige consentimento">Views</th>
            <th className="px-4 py-3">Idioma</th>
            <th className="px-4 py-3">Categoria</th>
            <th className="px-4 py-3">Autor</th>
            <th className="px-4 py-3">Atualizado</th>
            {isAdmin ? <th className="px-4 py-3 text-right">Ações</th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-line/5 hover:bg-paper/[0.02]">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                <Link href={`/admin/artigos/${item.id}`} className="font-medium text-paper hover:text-gold">
                  {item.title}
                </Link>
                <CopyArticleLink item={item} />
                </div>
                <p className="text-xs text-paper/40">{item.slug}</p>
              </td>
              <td className="px-4 py-3">
                <span className={`rounded border px-2 py-0.5 text-xs ${STATUS_BADGE[item.status as ArticleStatus]}`}>
                  {STATUS_LABELS[item.status as ArticleStatus]}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="flex flex-wrap gap-1 text-[10px] font-bold uppercase tracking-wider">
                  {item.has_video_horizontal ? (
                    <span className="rounded border border-gold/35 px-1.5 py-0.5 text-gold">16:9</span>
                  ) : null}
                  {item.has_video_vertical ? (
                    <span className="rounded border border-rise/35 px-1.5 py-0.5 text-rise/90">9:16</span>
                  ) : null}
                  {!item.has_video_horizontal && !item.has_video_vertical ? (
                    <span className="text-paper/35">—</span>
                  ) : null}
                </span>
              </td>
              <td className="px-4 py-3 tabular-nums text-paper/70">{item.view_count.toLocaleString("pt-BR")}</td>
              <td className="px-4 py-3 uppercase text-paper/60">{item.language}</td>
              <td className="px-4 py-3 text-paper/60">{item.category_name ?? "—"}</td>
              <td className="px-4 py-3 text-paper/55">{item.author_name ?? "—"}</td>
              <td className="px-4 py-3 text-paper/50">{new Date(item.updated_at).toLocaleString("pt-BR")}</td>
              {isAdmin ? (
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => requestDelete(item.id)}
                    className="text-xs text-fall hover:underline"
                  >
                    Excluir
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
          {!items.length ? (
            <tr>
              <td colSpan={isAdmin ? 9 : 8} className="px-4 py-8 text-center text-paper/50">
                Nenhum artigo encontrado.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <AdminPasswordDialog
        open={passwordOpen}
        title="Excluir artigo"
        description="Esta ação é permanente. Confirme com sua senha de administrador."
        confirmLabel="Excluir"
        onClose={() => {
          setPasswordOpen(false);
          setPendingId(null);
        }}
        onConfirm={confirmDelete}
      />
    </>
  );
}
