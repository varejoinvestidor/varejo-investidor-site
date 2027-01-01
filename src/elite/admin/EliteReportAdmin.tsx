"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {operationPageHref,type OperationPage} from "./operationPaging";
import { EliteMonthlyConsolidatedPanel } from "./EliteMonthlyConsolidatedPanel";
import { deleteEliteOperation, upsertEliteMonthly, upsertEliteOperation } from "../actions";
import { computeSignalPips, formatPipsLabel } from "../pips";
import { formatManualResult, type ManualResultUnit } from "../resolveOperationPips";
import { ElitePipsQuickEdit } from "./ElitePipsQuickEdit";
import type { EliteMonthlyReportRow, EliteOperationRow } from "../types";
import { ELITE_ASSET_SUGGESTIONS } from "../assets";
import { parseWhatsAppSignal } from "../whatsappParse";
import { EliteOperationsMobileList } from "./EliteOperationsMobileList";
import { EliteSchemaAlert } from "./EliteSchemaAlert";
import { EliteAdminSubnav } from "./EliteAdminSubnav";
import { EliteHistoryCoverage } from "./EliteHistoryCoverage";
import type { HistoryCoverage } from "./historyCoverage";
import {
  defaultReportMonth,
  defaultTradedOnIso,
  draftFromRow,
  emptyOperationDraft,
  type OperationDraft,
} from "./operationFormState";
import {
  rowFromTradeResult,
  tradeResultFromRow,
  tradeResultLabel,
  TRADE_RESULT_OPTIONS,
  type TradeResultKey,
} from "./tradeResult";

type Props = {
  operations: EliteOperationRow[];
  monthly: EliteMonthlyReportRow[];
  operationPage: OperationPage;
  operationPageBase?: string;
  loadError?: string | null;
  coverage?: HistoryCoverage | null;
};

function toNum(value: string | FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function WhatsappPreview({
  draft,
}: {
  draft: OperationDraft;
}) {
  const entry = toNum(draft.entry);
  const take = toNum(draft.take);
  const stop = toNum(draft.stop);
  const { status: draftStatus, closeOutcome: draftClose } = rowFromTradeResult(draft.tradeResult);

  const calc = useMemo(
    () =>
      computeSignalPips({
        asset: draft.asset || "EUR/USD",
        direction: draft.direction,
        status: draftStatus,
        entry,
        take,
        stop,
        closeOutcome: draftClose,
        manualPips: draft.tradeResult === "manual" ? toNum(draft.manualPips) ?? undefined : undefined,
      }),
    [draft.asset, draft.direction, draft.tradeResult, draft.manualPips, draftStatus, draftClose, entry, take, stop],
  );

  if (!draft.asset || entry === null) return null;

  return (
    <div className="sm:col-span-2 space-y-3">
      <pre className="admin-control whitespace-pre-wrap rounded-lg border border-line/15 p-4 font-mono text-xs leading-relaxed text-paper/80">
        {`Sinal: ${draft.signalNumber || "—"}\n🔔 ${draft.asset} ${draft.direction.toUpperCase()}  ${draft.entry}\n🎯 Take Profit: ${draft.take || "—"}\n🚫 Stop Loss: ${draft.stop || "—"}`}
      </pre>
      <div className="rounded-lg border border-gold/20 bg-gold/5 p-4 text-sm text-paper/85">
        <p className="text-xs font-bold uppercase tracking-wider text-gold">Pips calculados</p>
        <dl className="mt-2 grid gap-1 sm:grid-cols-3">
          <div>
            <dt className="text-paper/50">Até o take</dt>
            <dd className="font-mono tabular-nums text-rise">{formatPipsLabel(calc.takePips)}</dd>
          </div>
          <div>
            <dt className="text-paper/50">Até o stop</dt>
            <dd className="font-mono tabular-nums text-fall">{formatPipsLabel(calc.stopPips)}</dd>
          </div>
          <div>
            <dt className="text-paper/50">Resultado</dt>
            <dd className="font-mono tabular-nums font-bold">
              {draft.tradeResult === "in_progress" ? "Em andamento" : draft.tradeResult === "manual" && toNum(draft.manualPips) !== null ? formatManualResult(toNum(draft.manualPips)!, draft.manualUnit) : calc.resultLabel}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function eliteSchemaMissing(error: string | null | undefined): boolean {
  if (!error) return false;
  return /elite_operations|elite_monthly|schema cache|PGRST205|could not find the table/i.test(error);
}

export function EliteReportAdmin({ operations, monthly, operationPage, operationPageBase="/admin/relatorio-elite", loadError, coverage }: Props) {
  const [message, setMessage] = useState<string | null>(loadError ?? null);
  const schemaBlocked = eliteSchemaMissing(loadError) || eliteSchemaMissing(message);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pasteText, setPasteText] = useState("");
  const formSectionRef = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState<OperationDraft>(emptyOperationDraft());
  const [historicalEntry, setHistoricalEntry] = useState(false);

  function registerHistoricalMonth(month: string) {
    if (editingId && !confirm('Sair da edição atual para cadastrar neste mês?')) return;
    setEditingId(null);
    setHistoricalEntry(true);
    setDraft({...emptyOperationDraft(), reportMonth: month, tradedOn: "", showPublic: false});
    setPasteText("");
    setMessage(null);
    formSectionRef.current?.scrollIntoView({behavior: "smooth", block: "start"});
  }

  const visibleOps = operations;

  function applyPaste() {
    const parsed = parseWhatsAppSignal(pasteText);
    if ("error" in parsed) {
      setMessage(parsed.error);
      return;
    }
    setMessage(null);
    setDraft((prev) => ({
      ...prev,
      signalNumber: parsed.signalNumber != null ? String(parsed.signalNumber) : prev.signalNumber,
      asset: parsed.asset,
      direction: parsed.direction,
      entry: String(parsed.entry),
      take: String(parsed.take),
      stop: String(parsed.stop),
      reportMonth: prev.reportMonth.trim() || defaultReportMonth(),
      tradedOn: prev.tradedOn.trim() || (historicalEntry ? "" : defaultTradedOnIso()),
    }));
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startEdit(row: EliteOperationRow) {
    setHistoricalEntry(false);
    setEditingId(row.id);
    setDraft(draftFromRow(row));
    setMessage(null);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function removeOperation(row: EliteOperationRow) {
    if (!confirm(`Excluir sinal ${row.signal_number ?? row.asset}?`)) return;
    const result=await deleteEliteOperation(row.id);
    if(result.ok)window.location.reload();
    else setMessage(result.error??"Não foi possível excluir.");
  }

  function cancelEdit() {
    setHistoricalEntry(false);
    setEditingId(null);
    setDraft(emptyOperationDraft());
    setPasteText("");
  }

  async function onSubmitOperation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const entry = toNum(form.get("entry_price"));
    const take = toNum(form.get("take_price"));
    const stop = toNum(form.get("stop_price"));
    const tradeResult = String(form.get("trade_result") ?? "in_progress") as TradeResultKey;
    const { status, closeOutcome } = rowFromTradeResult(tradeResult);
    const manualValue = tradeResult === "manual" ? toNum(form.get("manual_pips")) : null;
    const manualUnit: ManualResultUnit = draft.manualUnit;
    const manualPips = manualUnit === "pips" ? manualValue : null;
    if (tradeResult === "manual" && manualValue === null) {
      setMessage("Informe o resultado manual.");
      return;
    }

    const calc = computeSignalPips({
      asset: String(form.get("asset") ?? ""),
      direction: (String(form.get("direction") ?? "Compra") as "Compra" | "Venda"),
      status,
      entry,
      take,
      stop,
      closeOutcome,
      manualPips: manualPips ?? undefined,
    });

    const result = await upsertEliteOperation({
      id: editingId ?? undefined,
      asset: String(form.get("asset") ?? ""),
      direction: (String(form.get("direction") ?? "Compra") as "Compra" | "Venda"),
      status,
      signal_number: form.get("signal_number") ? Number(form.get("signal_number")) : null,
      entry_price: entry,
      take_price: take,
      stop_price: stop,
      close_outcome: closeOutcome,
      result_pips: tradeResult === "manual" ? manualPips ?? 0 : calc.resultPips,
      result_label:
        status === "active"
          ? "Em andamento"
          : tradeResult === "manual" && manualValue != null
            ? formatManualResult(manualValue, manualUnit)
            : calc.resultLabel,
      report_month: String(form.get("report_month") ?? ""),
      traded_on: String(form.get("traded_on") ?? "") || null,
      updated_label: String(form.get("updated_label") ?? "Atualizado"),
      sort_order: Number(form.get("sort_order") ?? 0),
      show_public: form.get("show_public") === "on",
      signal_tier: (String(form.get("signal_tier") ?? "elite") === "free" ? "free" : "elite") as "free" | "elite",
    });
    if (!result.ok) setMessage(result.error ?? "Erro ao salvar.");
    else window.location.reload();
  }

  async function onNewMonthly(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const assetsRaw = String(form.get("assets") ?? "");
    const result = await upsertEliteMonthly({
      year: Number(form.get("year")),
      month_index: Number(form.get("month_index")),
      month_label: String(form.get("month_label") ?? ""),
      signals: Number(form.get("signals") ?? 0),
      pips: Number(form.get("pips") ?? 0),
      result_label: String(form.get("result_label") ?? ""),
      status_label: String(form.get("status_label") ?? "Disponível"),
      assets: assetsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (!result.ok) setMessage(result.error ?? "Erro ao salvar.");
    else window.location.reload();
  }

  const fieldClass =
    "admin-control w-full min-h-[44px] rounded border border-line/15 px-3 py-2.5 text-base sm:text-sm";

  return (
    <div className="admin-elite-report mx-auto max-w-6xl space-y-8 md:space-y-10">
      <EliteAdminSubnav />
      {coverage ? <EliteHistoryCoverage coverage={coverage} onRegister={registerHistoricalMonth} /> : loadError ? <p className="rounded-lg border border-fall/30 p-4 text-sm text-fall">Controle histórico indisponível. Recarregue para consultar os meses; não é possível confirmar lacunas agora.</p> : null}
      <p className="text-sm text-paper/60">
        Cadastre no mesmo formato do WhatsApp. Ao publicar, o consolidado do mês e{" "}
        <a href="/relatorio-elite" className="text-gold hover:underline" target="_blank" rel="noreferrer">
          /relatorio-elite
        </a>{" "}
        são atualizados.
      </p>
      {message ? <EliteSchemaAlert message={message} /> : null}

      <section className="space-y-4 rounded-xl border border-line/12 p-4 sm:p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gold">Colar do WhatsApp</h3>
        <textarea
          rows={5}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={`Sinal: 4.419\n🔔 USPX500 COMPRA 5842.5\n🔔 BTC/USD VENDA 95000\n🎯 Take Profit: …\n🚫 Stop Loss: …`}
          className={`${fieldClass} font-mono text-xs`}
        />
        <button
          type="button"
          onClick={applyPaste}
          className="rounded border border-gold/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold"
        >
          Preencher formulário
        </button>
      </section>

      <section ref={formSectionRef} className="space-y-4 rounded-xl border border-line/12 p-3 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold">
            {editingId ? "Editar operação" : historicalEntry ? "Cadastro histórico: " + draft.reportMonth : "Nova operação"}
          </h3>
          {editingId || historicalEntry ? (
            <button type="button" onClick={cancelEdit} className="text-xs text-paper/50 hover:text-paper">
              Cancelar
            </button>
          ) : null}
        </div>

        {historicalEntry && <p className="rounded-lg border border-gold/25 bg-gold/5 p-3 text-sm text-paper/75">Informe o número original e a data, se conhecida. A publicação está desmarcada por padrão para preservar o relatório existente durante a conferência.</p>}
        <form id="elite-operation-form" onSubmit={(e) => void onSubmitOperation(e)} className="grid gap-4 sm:grid-cols-2">
          <fieldset className="sm:col-span-2 grid grid-cols-1 gap-3 rounded-lg border border-gold/15 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-gold">Identificação</legend>
            <label className="block text-xs text-paper/50">
              Nº do sinal
              <input
                name="signal_number"
                type="number"
                min={1}
                required={!editingId}
                value={draft.signalNumber}
                onChange={(e) => setDraft((p) => ({ ...p, signalNumber: e.target.value }))}
                placeholder="4419"
                className={`${fieldClass} mt-1`}
              />
            </label>
            <label className="block text-xs text-paper/50 sm:col-span-2 lg:col-span-1">
              Ativo
              <input
                name="asset"
                list="elite-asset-suggestions"
                required
                value={draft.asset}
                onChange={(e) => setDraft((p) => ({ ...p, asset: e.target.value.toUpperCase() }))}
                placeholder="USPX500 · BTC/USD · SPY"
                className={`${fieldClass} mt-1 font-mono`}
              />
              <datalist id="elite-asset-suggestions">
                {ELITE_ASSET_SUGGESTIONS.map((symbol) => (
                  <option key={symbol} value={symbol} />
                ))}
              </datalist>
              <p className="mt-1 text-[10px] leading-4 text-paper/40">
                Forex, índices, cripto, ações e ETFs (ex.: USPX500, AAPL).
              </p>
            </label>
            <label className="block text-xs text-paper/50">
              Direção
              <select
                name="direction"
                value={draft.direction}
                onChange={(e) => setDraft((p) => ({ ...p, direction: e.target.value as "Compra" | "Venda" }))}
                className={`${fieldClass} mt-1`}
              >
                <option value="Compra">Compra</option>
                <option value="Venda">Venda</option>
              </select>
            </label>
            <label className="block text-xs text-paper/50">
              Canal
              <select
                name="signal_tier"
                value={draft.signalTier}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, signalTier: e.target.value === "free" ? "free" : "elite" }))
                }
                className={`${fieldClass} mt-1`}
              >
                <option value="elite">Elite</option>
                <option value="free">Free</option>
              </select>
            </label>
          </fieldset>

          <fieldset className="sm:col-span-2 grid grid-cols-1 gap-3 rounded-lg border border-rise/20 p-4 sm:grid-cols-3">
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-rise">Preços (como no WhatsApp)</legend>
            <label className="block text-xs text-paper/50">
              Entrada
              <input
                name="entry_price"
                type="number"
                step="any"
                required
                value={draft.entry}
                onChange={(e) => setDraft((p) => ({ ...p, entry: e.target.value }))}
                placeholder="109.397"
                className={`${fieldClass} mt-1 font-mono`}
              />
            </label>
            <label className="block text-xs text-paper/50">
              Take profit
              <input
                name="take_price"
                type="number"
                step="any"
                required={!editingId || draft.tradeResult !== "manual"}
                value={draft.take}
                onChange={(e) => setDraft((p) => ({ ...p, take: e.target.value }))}
                placeholder="109.761"
                className={`${fieldClass} mt-1 font-mono`}
              />
            </label>
            <label className="block text-xs text-paper/50">
              Stop loss
              <input
                name="stop_price"
                type="number"
                step="any"
                required={!editingId || draft.tradeResult !== "manual"}
                value={draft.stop}
                onChange={(e) => setDraft((p) => ({ ...p, stop: e.target.value }))}
                placeholder="108.901"
                className={`${fieldClass} mt-1 font-mono`}
              />
            </label>
          </fieldset>

          <label className="block text-xs text-paper/50 sm:col-span-2">
            Resultado do trade
            <select
              name="trade_result"
              value={draft.tradeResult}
              onChange={(e) => setDraft((p) => ({ ...p, tradeResult: e.target.value as TradeResultKey }))}
              className={`${fieldClass} mt-1`}
            >
              {TRADE_RESULT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {draft.tradeResult === "manual" ? (
            <>
            <label className="block text-xs text-paper/50">
              Unidade do resultado
              <select name="manual_unit" value={draft.manualUnit}
                onChange={e => setDraft(p => ({ ...p, manualUnit: e.target.value as ManualResultUnit }))}
                className={`${fieldClass} mt-1`}>
                <option value="pips">Pips</option>
                <option value="points">Pontos</option>
                <option value="price_delta">Variação de preço</option>
              </select>
            </label>
            <label className="block text-xs text-paper/50">
              Resultado manual
              <input
                name="manual_pips"
                type="number"
                step="any"
                required
                value={draft.manualPips}
                onChange={(e) => setDraft((p) => ({ ...p, manualPips: e.target.value }))}
                placeholder="Ex: -120 ou 37,6"
                className={`${fieldClass} mt-1 font-mono`}
              />
            </label>
            </>
          ) : null}

          <WhatsappPreview draft={draft} />

          <label className="block text-xs text-paper/50">
            Mês/ano do relatório
            <input
              name="report_month"
              required
              value={draft.reportMonth}
              onChange={(e) => setDraft((p) => ({ ...p, reportMonth: e.target.value }))}
              placeholder="Maio/2026"
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-paper/50">
            Data da operação
            <input
              name="traded_on"
              type="date"
              value={draft.tradedOn}
              onChange={(e) => setDraft((p) => ({ ...p, tradedOn: e.target.value }))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-paper/50">
            Texto de atualização
            <input
              name="updated_label"
              value={draft.updatedLabel}
              onChange={(e) => setDraft((p) => ({ ...p, updatedLabel: e.target.value }))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-paper/50">
            Ordem na lista
            <input
              name="sort_order"
              type="number"
              value={draft.sortOrder}
              onChange={(e) => setDraft((p) => ({ ...p, sortOrder: e.target.value }))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <p className="text-[11px] leading-5 text-paper/45 sm:col-span-2">
            <strong className="text-paper/65">Canal Free</strong> libera entrada, alvo e stop no site.{" "}
            <strong className="text-paper/65">Elite</strong> oculta alvo e stop (badge ELITE).
          </p>
          <label className="flex items-center gap-2 text-sm text-paper/70 sm:col-span-2">
            <input
              type="checkbox"
              name="show_public"
              checked={draft.showPublic}
              onChange={(e) => setDraft((p) => ({ ...p, showPublic: e.target.checked }))}
            />
            Exibir no relatório público
          </label>
          <button
            type="submit"
            disabled={schemaBlocked}
            title={
              schemaBlocked
                ? "Instale as tabelas Elite no Supabase (alerta acima) antes de salvar."
                : undefined
            }
            className="sm:col-span-2 min-h-[48px] rounded bg-gold px-4 py-3 text-xs font-bold uppercase tracking-wider text-ink disabled:cursor-not-allowed disabled:opacity-45"
          >
            {editingId ? "Salvar alterações" : "Salvar operação"}
          </button>
        </form>
      </section>

      <section id="sinais-salvos" className="scroll-mt-4 space-y-3 rounded-xl border border-line/12 p-4 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/55">Sinais salvos</h3>
          <p className="text-xs text-paper/45">
            {loadError?"Consulta indisponível (N/D)":`${visibleOps.length} de ${operationPage.filteredTotal} exibidos · banco: ${operationPage.totalOperations}`}
          </p>
        </div>
        <form method="get" action={operationPageBase+"#sinais-salvos"} className="flex flex-col gap-2 sm:flex-row">
          <label className="w-full min-w-0">
            <span className="sr-only">Buscar sinal por número, ativo ou mês. Use # seguido do número para correspondência exata.</span>
            <input type="search" name="q" maxLength={100} defaultValue={operationPage.search}
              placeholder="Buscar por nº, ativo ou mês (ex: #4533 ou Julho/2026)" className={fieldClass}/>
          </label>
          <button className="min-h-11 rounded border border-gold/35 px-4 text-sm font-semibold text-gold">Buscar</button>
          {operationPage.search&&<Link href={operationPageHref(1,"",operationPageBase)} className="flex min-h-11 items-center justify-center rounded border border-line/15 px-4 text-sm">Limpar</Link>}
        </form>
        <EliteOperationsMobileList
          rows={visibleOps}
          emptyMessage={loadError?"Consulta indisponível (N/D)":"Nenhum sinal nesta busca."}
          editingId={editingId}
          onEdit={startEdit}
          onDelete={(row)=>void removeOperation(row)}
        />
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[960px] text-sm">
            <thead className="text-xs uppercase tracking-wider text-paper/45">
              <tr>
                <th className="px-3 py-2 text-left">Sinal</th>
                <th className="px-3 py-2 text-left">Ativo</th>
                <th className="px-3 py-2">Tipo</th>
                <th className="px-3 py-2">Dir.</th>
                <th className="px-3 py-2">Entrada</th>
                <th className="px-3 py-2">Take</th>
                <th className="px-3 py-2">Stop</th>
                <th className="px-3 py-2">Pips</th>
                <th className="px-3 py-2">Mês</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {visibleOps.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-3 py-8 text-center text-paper/40">
                    {loadError?"Não foi possível consultar os sinais.":operationPage.totalOperations===0
                      ?"Nenhum sinal cadastrado ainda.":"Nenhum resultado para esta busca."}
                  </td>
                </tr>
              ) : (
                visibleOps.map((row) => (
                  <tr
                    key={row.id}
                    className={`border-t border-line/5 ${
                      editingId === row.id ? "bg-gold/10" : row.status === "active" ? "bg-rise/10" : ""
                    }`}
                  >
                    <td className="px-3 py-2 font-mono tabular-nums text-gold">{row.signal_number ?? "—"}</td>
                    <td className="px-3 py-2 font-mono font-semibold">{row.asset}</td>
                    <td className="px-3 py-2 text-xs uppercase text-paper/55">{row.signal_tier === "free" ? "Free" : "Elite"}</td>
                    <td className="px-3 py-2">{row.direction}</td>
                    <td className="px-3 py-2 font-mono text-xs">{row.entry_price ?? "—"}</td>
                    <td className="px-3 py-2 font-mono text-xs text-rise/90">{row.take_price ?? "—"}</td>
                    <td className="px-3 py-2 font-mono text-xs text-fall/90">{row.stop_price ?? "—"}</td>
                    <td className="px-3 py-2">
                      <ElitePipsQuickEdit row={row} />
                    </td>
                    <td className="px-3 py-2 text-paper/55">{row.report_month}</td>
                    <td className="px-3 py-2 text-xs">
                      {tradeResultLabel(tradeResultFromRow(row))}
                    </td>
                    <td className="px-3 py-2 text-right space-x-3">
                      <button type="button" className="text-xs text-gold hover:underline" onClick={() => startEdit(row)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="text-xs text-fall hover:underline"
                        onClick={()=>void removeOperation(row)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loadError&&operationPage.filteredTotal>0&&<nav aria-label="Paginação de sinais" className="flex flex-wrap items-center justify-between gap-3 border-t border-line/15 pt-3">
          <p className="text-xs text-paper/65">Página {operationPage.page} de {operationPage.pages} · {operationPage.from+1}–{operationPage.from+visibleOps.length} de {operationPage.filteredTotal}</p>
          <div className="flex flex-wrap gap-2">
            {operationPage.page>1&&<Link href={operationPageHref(1,operationPage.search,operationPageBase)} className="rounded border border-line/25 px-3 py-2 text-sm">Primeira</Link>}
            {operationPage.page>1&&<Link href={operationPageHref(operationPage.page-1,operationPage.search,operationPageBase)} className="rounded border border-line/25 px-3 py-2 text-sm">Anterior</Link>}
            {operationPage.page<operationPage.pages&&<Link href={operationPageHref(operationPage.page+1,operationPage.search,operationPageBase)} className="rounded border border-gold/30 px-3 py-2 text-sm text-gold">Próxima</Link>}
            {operationPage.page<operationPage.pages&&<Link href={operationPageHref(operationPage.pages,operationPage.search,operationPageBase)} className="rounded border border-line/25 px-3 py-2 text-sm">Última</Link>}
          </div>
        </nav>}
      </section>

      <section className="space-y-4 rounded-xl border border-line/12 p-4 sm:p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gold">Consolidado mensal (ajuste manual)</h3>
        <p className="text-xs text-paper/50">Recalculado automaticamente ao salvar sinais. Use só para correções.</p>
        <form onSubmit={(e) => void onNewMonthly(e)} className="grid gap-3 sm:grid-cols-2">
          <input name="year" type="number" required placeholder="Ano" className={fieldClass} />
          <input name="month_index" type="number" min={0} max={11} required placeholder="Mês index (0-11)" className={fieldClass} />
          <input name="month_label" required placeholder="Nome mês" className={fieldClass} />
          <input name="signals" type="number" placeholder="Qtd sinais" className={fieldClass} />
          <input name="pips" type="number" placeholder="Pips" className={fieldClass} />
          <input name="result_label" placeholder="Resultado (+805 pips)" className={fieldClass} />
          <input name="status_label" defaultValue="Finalizado" className={fieldClass} />
          <input name="assets" placeholder="Ativos, separados por vírgula" className={`${fieldClass} sm:col-span-2`} />
          <button type="submit" className="sm:col-span-2 rounded border border-gold/35 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold">
            Salvar mês
          </button>
        </form>
        {loadError&&monthly.length===0?<p className="text-sm text-paper/65">Consolidado mensal indisponível (N/D).</p>:<EliteMonthlyConsolidatedPanel
          monthly={monthly}
          title="Meses cadastrados"
          subtitle="Visão agrupada por ano. Use o formulário acima só para correções pontuais."
        />}
      </section>
    </div>
  );
}
