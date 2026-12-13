"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteManualPhoto, inspectPublicPhotoUsage, uploadManualPhoto, uploadMedia, type ManualPhoto, type MediaRow,
} from "../media/actions";

const accept = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const actionClass = "min-h-11 rounded border border-line/20 px-3 text-xs text-paper disabled:opacity-60";

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function MediaLibrary({ items, temporary, temporaryError, canInspect }: {
  items: MediaRow[];
  temporary: ManualPhoto[] | null;
  temporaryError?: string;
  canInspect: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [publicMessage, setPublicMessage] = useState<string | null>(null);
  const [temporaryMessage, setTemporaryMessage] = useState<string | null>(null);
  const [usage, setUsage] = useState<Record<string, string>>({});
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

  async function onUpload(event: FormEvent<HTMLFormElement>, isTemporary = false) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const message = isTemporary ? setTemporaryMessage : setPublicMessage;
    message(null);
    setBusy(isTemporary ? "temporary-upload" : "public-upload");
    try {
      const data = new FormData(form);
      const result = await (isTemporary ? uploadManualPhoto(data) : uploadMedia(data));
      if (!result.ok) { message(result.error); return; }
      form.reset();
      message(isTemporary ? "Imagem temporária salva." : "Imagem adicionada à biblioteca.");
      router.refresh();
    } catch {
      message("Não foi possível confirmar o envio. Recarregue a lista antes de tentar novamente.");
    } finally {
      setBusy(null);
    }
  }

  async function onTemporaryDelete(item: ManualPhoto) {
    if (busy || !window.confirm(`Apagar "${item.label}" permanentemente do Supabase? Não há recuperação pela biblioteca.`)) return;
    setTemporaryMessage(null);
    setBusy(item.name);
    try {
      const result = await deleteManualPhoto(item.name, true);
      setTemporaryMessage(result.ok ? "Imagem apagada do Supabase." : result.error);
      router.refresh();
    } catch {
      setTemporaryMessage("Não foi possível confirmar a exclusão. Recarregue a lista antes de tentar novamente.");
    } finally {
      setBusy(null);
    }
  }

  async function onInspect(id: string) {
    if (busy) return;
    setBusy(id);
    let description: string;
    try {
      const result = await inspectPublicPhotoUsage(id);
      description = !result.ok ? result.error : result.references.length
        ? `Uso interno encontrado: ${result.references.join(", ")}. Exclusão bloqueada.`
        : "Nenhum uso interno encontrado nesta busca. Links externos, filas e cópias antigas não são verificáveis; exclusão bloqueada.";
    } catch {
      description = "Não foi possível concluir a busca. A imagem permanece protegida.";
    } finally {
      setBusy(null);
    }
    setUsage(current => ({ ...current, [id]: description }));
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onUpload} className="space-y-4 rounded-xl border border-line/12 p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-paper/55">Upload público</h3>
        <input type="file" name="file" accept={accept} aria-label="Selecionar imagem pública" required />
        <input name="alt" placeholder="Texto alternativo" className="w-full max-w-md rounded border border-line/15 bg-[#0a0a0a] px-3 py-2 text-sm" />
        <button type="submit" disabled={!!busy} className="rounded bg-gold px-4 py-2 text-xs font-bold uppercase text-ink disabled:opacity-50">
          {busy === "public-upload" ? "Enviando…" : "Enviar"}
        </button>
        {publicMessage && <p className="text-sm text-paper" role="status">{publicMessage}</p>}
      </form>

      {canInspect && (
        <section aria-labelledby="temporarias-titulo" className="space-y-4 rounded-xl border border-line/12 p-6">
          <h3 id="temporarias-titulo" className="text-base font-semibold text-paper">Imagens temporárias privadas</h3>
          <p className="text-sm text-paper/70">Só para fotos de trabalho que não vão para o site nem para redes. Não geram URL pública. A lixeira apaga o arquivo do Supabase.</p>
          {temporaryError && <p className="text-sm text-fall" role="status">{temporaryError}</p>}
          {temporary && (
            <>
              <form onSubmit={event => onUpload(event, true)} className="flex flex-wrap items-center gap-2">
                <input type="file" name="file" aria-label="Selecionar imagem temporária" accept={accept} required />
                <button type="submit" disabled={!!busy} className={actionClass}>{busy === "temporary-upload" ? "Enviando…" : "Adicionar imagem temporária"}</button>
              </form>
              {temporary.length === 0 ? <p className="text-sm text-paper/65">Nenhuma foto temporária.</p> : (
                <ul className="space-y-2">
                  {temporary.map(item => (
                    <li key={item.name} className="flex items-center justify-between gap-3 rounded border border-line/12 px-3 py-2">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-medium text-paper">{item.label}</p>
                        {item.bytes !== null && <p className="text-xs text-paper/65">{formatBytes(item.bytes)}</p>}
                      </div>
                      <button type="button" aria-label={`Apagar temporária ${item.label}`} disabled={!!busy} onClick={() => onTemporaryDelete(item)}
                        className="flex min-h-11 shrink-0 items-center gap-2 rounded border border-line/20 px-3 py-2 text-xs text-fall disabled:opacity-60">
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16m-14 0 1 13h10l1-13M9 7V4h6v3m-5 4v5m4-5v5" /></svg>
                        {busy === item.name ? "Apagando…" : "Apagar"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {temporaryMessage && <p className="text-sm text-paper" role="status">{temporaryMessage}</p>}
            </>
          )}
        </section>
      )}
      <div>
        <h3 className="text-base font-semibold text-paper">Imagens públicas da biblioteca</h3>
        <p className="mt-1 text-sm text-paper/70">As URLs destas fotos podem estar em uso no site ou em compartilhamentos. Por segurança, estas imagens não entram na lixeira.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const url = `${baseUrl}/storage/v1/object/public/publisher-media/${item.storage_path}`;
          return (
            <div key={item.id} className="overflow-hidden rounded-lg border border-line/12 bg-paper/[0.02]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={item.alt_text ?? item.file_name} className="aspect-video w-full object-cover" />
              <div className="space-y-1 p-3 text-xs text-paper/60">
                <p className="truncate font-medium text-paper/80">{item.file_name}</p>
                <p>{formatBytes(item.byte_size)}</p>
                <input readOnly value={url} className="w-full rounded border border-line/10 bg-[#0a0a0a] px-2 py-1 text-[10px] text-paper/50" onFocus={(e) => e.target.select()} />
                {canInspect && (
                  <>
                    <button type="button" disabled={!!busy} onClick={() => onInspect(item.id)} className={actionClass}>
                      {busy === item.id ? "Verificando…" : "Verificar usos internos"}
                    </button>
                    {usage[item.id] && <p className="text-xs text-paper/70" role="status">{usage[item.id]}</p>}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
