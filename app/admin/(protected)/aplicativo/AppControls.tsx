"use client";

import { useState } from "react";
import { saveAppFeedOrder } from "../../../../src/mobileApp/adminActions";
import { APP_FEED_ORDERS, APP_NOTICE_TEMPLATES, type AppFeedOrder, type AppNoticeKind } from "../../../../src/mobileApp/controlModel";

const tile = "min-w-0 rounded-xl border border-line/15 bg-paper/[0.02] p-4 sm:p-6";
const field = "min-h-[44px] w-full rounded-lg border border-line/20 bg-ink px-3 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

export function AppControls({ current, storageAvailable }: { current: AppFeedOrder; storageAvailable: boolean }) {
  const [saved, setSaved] = useState(current);
  const [order, setOrder] = useState(current);
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState<AppNoticeKind>("analysis");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const chosen = APP_FEED_ORDERS.find(({ value }) => value === order)!;
  const preview = APP_NOTICE_TEMPLATES[notice];

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <section aria-labelledby="app-feed-heading" className={tile}>
        <h2 id="app-feed-heading" className="text-lg font-semibold text-paper">Vitrine do app</h2>
        <p className="mt-1 text-sm leading-relaxed text-paper/65">O primeiro item fica em destaque na seção Artigos. Esta mudança não altera a ordem no site nem despublica conteúdo.</p>
        <label className="mt-4 grid gap-1 text-sm font-medium text-paper">Ordem dos artigos
          <select className={field} value={order} disabled={!storageAvailable || pending} onChange={(e) => {
            setOrder(e.target.value as AppFeedOrder); setConfirm(false); setMessage("");
          }}>
            {APP_FEED_ORDERS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <p className="mt-2 text-xs leading-relaxed text-paper/65">{chosen.description}</p>
        {!storageAvailable ? <p className="mt-4 text-sm text-paper/70" role="status">A configuração não pôde ser lida. Alterações bloqueadas até restabelecer a conexão.</p> : (
          <form className="mt-4 space-y-3" onSubmit={async (e) => {
            e.preventDefault();
            if (!confirm || order === saved || pending) return;
            setPending(true);
            try {
              const result = await saveAppFeedOrder(order);
              setMessage(result.message);
              if (result.ok) { setSaved(order); setConfirm(false); }
            } catch {
              setMessage("Não foi possível confirmar a alteração. Atualize a página e verifique a ordem salva.");
            } finally {
              setPending(false);
            }
          }}>
            {order !== saved ? (
              <label className="flex min-h-[44px] items-start gap-2 text-sm leading-relaxed text-paper">
                <input type="checkbox" disabled={pending} checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-current" />
                Confirmo a mudança na vitrine pública em português.
              </label>
            ) : null}
            <button type="submit" disabled={!confirm || pending || saved === order} className="min-h-[44px] rounded-lg border border-gold/45 bg-gold/10 px-4 text-sm font-semibold text-gold focus-visible:outline focus-visible:outline-2 disabled:opacity-50">
              {pending ? "Salvando…" : "Aplicar no app"}
            </button>
            <p role="status" className="text-sm text-paper/70">{message}</p>
          </form>
        )}
      </section>

      <section aria-labelledby="app-push-heading" className={tile}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 id="app-push-heading" className="text-lg font-semibold text-paper">Notificações do app</h2>
          <span className="rounded-full border border-line/20 px-2 py-1 text-xs font-semibold text-paper/70">Somente prévia</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-paper/65">O app aceita os modelos abaixo, mas este painel ainda não tem um serviço de envio conectado.</p>
        <label className="mt-4 grid gap-1 text-sm font-medium text-paper">Tipo de aviso
          <select className={field} value={notice} onChange={(e) => setNotice(e.target.value as AppNoticeKind)}>
            {Object.entries(APP_NOTICE_TEMPLATES).map(([kind, template]) => <option key={kind} value={kind}>{template.label}</option>)}
          </select>
        </label>
        <p className="mt-3 text-sm leading-relaxed text-paper/65"><strong className="text-paper">Público previsto:</strong> dispositivos com autorização para receber notificações do app.</p>
        <figure aria-live="polite" className="mt-3 rounded-xl border border-line/20 bg-paper/[0.04] p-4">
          <figcaption className="text-xs font-semibold uppercase tracking-wider text-paper/60">Prévia na tela bloqueada</figcaption>
          <p className="mt-2 font-semibold text-paper">{preview.title}</p>
          <p className="mt-1 text-sm text-paper/75">{preview.body}</p>
          <p className="mt-2 text-xs text-paper/60">Abre no app: {preview.destination}</p>
        </figure>
        <p className="mt-3 text-xs leading-relaxed text-paper/65">O aviso não mostra dados privados nem preços. Alertas individuais são configurados no próprio dispositivo.</p>
        <button type="button" disabled className="mt-4 min-h-[44px] rounded-lg border border-line/20 px-4 text-sm font-medium text-paper/60">Envio indisponível</button>
      </section>
    </div>
  );
}
