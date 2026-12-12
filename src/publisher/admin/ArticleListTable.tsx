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

function CopyArticleLink({ item, compact = false }: { item: ArticleListItem; compact?: boolean }) {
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
        className={compact ? "admin-article-card-action" : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded text-lg transition hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-30"}>
        <span aria-hidden="true">{compact ? (state === "copied" ? "Copiado" : state === "error" ? "Tentar copiar" : "Copiar link") : (state === "copied" ? "✅" : state === "error" ? "⚠️" : "🔗")}</span>
      </button>
      <span className="sr-only" role="status">{state !== "idle" ? label : ""}</span>
    </>
  );
}

function ArticleVideoBadges({ item, mobile = false }: { item: ArticleListItem; mobile?: boolean }) {
  return (
    <span className="flex flex-wrap gap-1 text-[10px] font-bold uppercase tracking-wider">
      {item.has_video_horizontal ? (
        <span className="admin-article-video-h rounded border border-gold/35 px-1.5 py-0.5 text-gold">16:9</span>
      ) : null}
      {item.has_video_vertical ? (
        <span className="admin-article-video-v rounded border border-rise/35 px-1.5 py-0.5 text-rise/90">9:16</span>
      ) : null}
      {!item.has_video_horizontal && !item.has_video_vertical ? (
        <span className="text-paper/55">{mobile ? "Sem vídeo" : "—"}</span>
      ) : null}
    </span>
  );
}

const mobileDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

function ArticleCards({ items, isAdmin, requestDelete }: Props & { requestDelete: (id: string) => void }) {
  return (
    <div className="admin-article-cards">
      {items.length ? (
        <ul aria-label="Lista de artigos">
          {items.map((item) => {
            const published = item.status === "published";
            const editHref = `/admin/artigos/${item.id}`;
            const updated = new Date(item.updated_at);
            const validDate = !Number.isNaN(updated.getTime());
            return (
              <li key={item.id}>
                <article className="admin-article-card">
                  <header>
                    <div className="admin-article-card-tags">
                      <span data-article-status={item.status} className={`rounded border px-2 py-0.5 text-xs ${STATUS_BADGE[item.status]}`}>
                        {STATUS_LABELS[item.status]}
                      </span>
                      <span className="admin-article-card-locale">{item.language}</span>
                    </div>
                    <h3 lang={item.language || undefined} dir="auto">{item.title}</h3>
                  </header>
                  <dl className="admin-article-card-meta">
                    <div><dt>Vídeo de capa</dt><dd><ArticleVideoBadges item={item} mobile /></dd></div>
                    <div><dt>Visualizações</dt><dd>{item.view_count.toLocaleString("pt-BR")}</dd></div>
                    {item.category_name ? <div><dt>Categoria</dt><dd dir="auto">{item.category_name}</dd></div> : null}
                    {item.author_name ? <div><dt>Autor</dt><dd dir="auto">{item.author_name}</dd></div> : null}
                    <div><dt>Atualizado (Brasília)</dt><dd>{validDate ? <time dateTime={item.updated_at}>{mobileDate.format(updated)}</time> : "—"}</dd></div>
                  </dl>
                  <div className="admin-article-card-actions" role="group" aria-label={`Ações: ${item.title}`}>
                    <Link prefetch={false} href={editHref} className="admin-article-card-action admin-article-card-edit">Editar</Link>
                    {published ? (
                      <>
                        <Link prefetch={false} href={getPublisherArticlePath(item.language, item.slug)} className="admin-article-card-action">Abrir artigo</Link>
                        <CopyArticleLink item={item} compact />
                      </>
                    ) : null}
                    {isAdmin ? (
                      <button className="admin-article-card-action admin-article-card-delete" type="button" onClick={() => requestDelete(item.id)}>
                        Excluir
                      </button>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : <p className="admin-article-empty">Nenhum artigo encontrado.</p>}
    </div>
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
      <ArticleCards items={items} isAdmin={isAdmin} requestDelete={requestDelete} />
      <div className="admin-article-table overflow-x-auto rounded-xl border border-line/12">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-line/10 text-xs font-bold uppercase tracking-wider text-paper/60">
          <tr>
            <th className="px-4 py-3">Título</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Vídeo</th>
            <th className="px-4 py-3">Views</th>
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
                <ArticleVideoBadges item={item} />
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
      </div>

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
