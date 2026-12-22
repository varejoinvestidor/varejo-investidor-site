"use client";

import { useState } from "react";
import { installViAnalyticsSchemaFromAdmin } from "../actions";

export function ViAnalyticsSchemaAlert({ state }: { state: "missing" | "unconfigured" | "partial" | "unavailable" }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onInstall() {
    setBusy(true);
    const result = await installViAnalyticsSchemaFromAdmin();
    setBusy(false);
    if (result.ok) window.location.reload();
    else setMessage(result.error ?? "Falha ao instalar.");
  }

  const text =
    state === "unavailable"
      ? "Não foi possível confirmar a conexão ou as permissões. Os dados do período estão indisponíveis, não zerados."
      : state === "unconfigured"
      ? "Supabase não configurado neste ambiente, métricas locais desativadas."
      : state === "partial"
        ? "A configuração da telemetria está incompleta. A instalação só deve ser executada manualmente por um administrador autorizado."
        : "A tabela de telemetria não foi encontrada. A instalação exige ação manual de um administrador autorizado.";

  return (
    <div
      className={`rounded-lg border p-4 text-sm text-paper/85 ${
        state === "partial" ? "border-gold/35 bg-gold/10" : "border-fall/35 bg-fall/10"
      }`}
    >
      <p>{message ?? text}</p>
      {state === "missing" || state === "partial" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onInstall()}
            className="rounded bg-gold px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-ink disabled:opacity-50"
          >
            {busy ? "Instalando…" : "Instalar agora (manual)"}
          </button>
          <p className="text-xs text-paper/55">Use somente a instalação completa e revisada para este ambiente. Não execute scripts antigos isoladamente.</p>
        </div>
      ) : null}
    </div>
  );
}
