"use client";

import { useRef, useState } from "react";
import { applyPublishedExampleCorrections, previewPublishedExampleCorrections } from "../translation/publishedExampleCorrectionActions";

type Preview = Awaited<ReturnType<typeof previewPublishedExampleCorrections>>;
type Result = Awaited<ReturnType<typeof applyPublishedExampleCorrections>>;
const confirmation = "CORRIGIR SOMENTE OS EXEMPLOS HIPOTÉTICOS";
const labels = {
  updated: "Corrigido sem republicar",
  already_applied: "Já estava corrigido; sem nova gravação",
  stale: "Versão mudou durante a execução; faça uma nova prévia",
  uncertain: "Gravação ou confirmação incerta; confira o Admin antes de qualquer nova ação",
  not_attempted: "Não tentado após interrupção",
};

export function PublishedExampleCorrections({ sourceId, writable }: { sourceId: string; writable: boolean }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pasted, setPasted] = useState("");
  const [raw, setRaw] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function previewText(value: string) {
    if (lock.current) return;
    lock.current=true; setBusy(true);
    setRaw(""); setPreview(null); setResult(null); setSelected([]); setConfirmed(false);
    try {
      if (new TextEncoder().encode(value).length > 160_000) { setPreview({ ok: false, error: "Pacote acima de 160 KB." }); return; }
      const next=await previewPublishedExampleCorrections(sourceId,value);
      if (next.ok) setRaw(value);
      setPreview(next);
    } catch {
      setPreview({ ok: false, error: "Não foi possível concluir a prévia. Nada foi salvo." });
    } finally { lock.current=false; setBusy(false); }
  }
  async function save() {
    if (!writable || lock.current || !confirmed || !preview?.ok || result || !selected.length) return;
    const selection=preview.items.flatMap(item => item.ticket && item.state==="ready" && selected.includes(item.id) ? [{ id: item.id, ticket: item.ticket }] : []);
    if (!selection.length || selection.length!==selected.length) return;
    lock.current=true; setBusy(true); setConfirmed(false);
    try {
      setResult(await applyPublishedExampleCorrections(sourceId, raw, selection, confirmation));
    } catch {
      setResult({ ok: false, error: "Não foi possível confirmar o resultado. Confira cada versão no Admin e na página pública; não reenvie este lote sem conciliar." });
    } finally { lock.current=false; setBusy(false); setSelected([]); }
  }
  return <details className="rounded-lg border border-line/15 p-4">
    <summary className="cursor-pointer text-sm font-semibold">Corrigir moedas de exemplos já publicados (até 5 versões)</summary>
    <p className="mt-2 text-sm">{writable ? "Somente trechos hipotéticos selecionados. Não muda URL, capa, banner, links ou data de publicação." : "Somente prévia. Nada pode ser gravado."}</p>
    <label className="mt-2 block text-sm">Pacote JSON de correções
      <input type="file" accept=".json,application/json" disabled={busy} className="block max-w-full pt-2"
        onChange={event => { const file=event.target.files?.[0]; event.target.value=""; if (file) void file.text().then(previewText); }}/>
    </label>
    <label className="mt-2 block text-sm">Ou cole o pacote JSON
      <textarea value={pasted} onChange={e=>setPasted(e.target.value)} disabled={busy} rows={4} className="block w-full rounded border border-line/20 p-2" />
    </label>
    <button type="button" disabled={busy || !pasted.trim()} onClick={()=>void previewText(pasted)} className="mt-2 rounded border border-line/20 px-3 py-2">Conferir pacote colado</button>
    {busy && <p role="status" className="mt-2 text-sm">Conferindo versões…</p>}
    {preview && !preview.ok && <p role="alert">{preview.error}</p>}
    {preview?.ok && <ul aria-label="Versões e diferenças" className="mt-3 grid gap-3">
      {preview.items.map(item => <li key={item.id} className="min-w-0 break-words rounded border border-line/15 p-3 text-sm">
        <p><strong>{item.locale.toUpperCase()} · {item.currency} · {item.title ?? item.slug}</strong></p>
        <p>{item.slug}{item.minutes ? ` · ${item.minutes} min` : ""}{item.publishedAt ? ` · publicação original: ${item.publishedAt}` : ""}</p>
        <a href={`/admin/artigos/${item.id}`} className="underline">Abrir edição existente</a>
        {item.state==="blocked" ? <p role="status">{item.error}</p> : item.state==="already_applied" ? <p>Correções já presentes. Não haverá gravação.</p> : null}
        {item.edits && <details className="my-2">
          <summary className="cursor-pointer">{item.edits.length} trechos para conferir</summary>
          <ol className="mt-1 list-decimal space-y-2 pl-5">
            {item.edits.map(edit => <li key={edit.path.join(".")}>
              <p>Antes: <span dir="auto">{edit.before}</span></p>
              <p>Depois: <span dir="auto">{edit.after}</span></p>
            </li>)}
          </ol>
        </details>}
        {writable && item.state==="ready" && !result && <label><input
          type="checkbox" checked={selected.includes(item.id)} disabled={busy}
          onChange={e => { const mark=e.target.checked; setConfirmed(false); setSelected(current => mark ? [...current,item.id] : current.filter(id => id!==item.id)); }}/>
          {" "}Selecionar esta correção
        </label>}
      </li>)}
    </ul>}
    {preview?.ok && writable && selected.length>0 && !result && <div className="mt-3 space-y-2">
      <label className="block text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>
        {" "}Revisei que todos os valores selecionados são hipotéticos e que não alteram dados reais.
      </label>
      <button type="button" onClick={()=>void save()} disabled={!confirmed || busy}
        className="rounded border border-line/20 px-3 py-2 disabled:opacity-50">Aplicar somente nas {selected.length} versões selecionadas</button>
    </div>}
    {result && !result.ok && <p role="alert">{result.error}</p>}
    {result?.ok && <ul aria-label="Recibos das correções" className="mt-3 text-sm">
      {result.receipts.map(item => <li key={item.id}><strong>{item.locale.toUpperCase()}</strong>: {labels[item.state]}
        {item.publishedAt ? ` · publicação original: ${item.publishedAt}` : ""}
      </li>)}
    </ul>}
  </details>;
}
