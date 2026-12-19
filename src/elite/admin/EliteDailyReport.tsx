"use client";

import { useState } from "react";
import { parseWhatsAppSignal } from "../whatsappParse";
import { parseClosings, reconcile } from "../dailyReconcile.mjs";

type AdminRow = Parameters<typeof reconcile>[1][number];
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", signDisplay: "exceptZero" });
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const dateText = (iso: string) => iso.split("-").reverse().join("/");
const field = "w-full rounded border border-line/30 bg-transparent p-3 text-paper";
const dateValid = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().slice(0,10) === iso;

export function EliteDailyReport({ admin, today, unavailable }: { admin: AdminRow[]; today: string; unavailable: boolean }) {
  const [day, setDay] = useState(today);
  const [messages, setMessages] = useState("");
  const [evidence, setEvidence] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [copied, setCopied] = useState("");
  const blocks = messages.replace(/[*_]/g, "").trim().split(/(?=^\s*Sinal:\s*[\d.]+\s*$)/im).filter(x => x.trim());
  const parsed = blocks.map((block) => {
    const legs = block.match(/^[^\n]*\b(?:COMPRA|VENDA|BUY|SELL)\s+[\d.,]+\s*$/gim) ?? [];
    return legs.length === 1 ? parseWhatsAppSignal(block) : { error: "Um ativo por sinal, sem linhas adicionais de entrada." };
  });
  const signals = parsed.flatMap(x => "error" in x || !x.signalNumber ? [] : [{ number: x.signalNumber, asset:x.asset, direction:x.direction, entry:x.entry }]);
  const badSignals = blocks.length - signals.length;
  const { closings, errors } = parseClosings(evidence);
  const { rows, totals, orphanClosings } = reconcile(signals, admin, confirmed ? closings : []);
  const issues = rows.some(row => row.state !== "Fechado e conciliado" && row.state !== "Em aberto");
  const blocked = unavailable || !dateValid(day) || badSignals > 0 || errors.length > 0 || orphanClosings.length > 0 || (!!evidence.trim() && !confirmed);
  const header = "🦅 Relatório " + (issues || blocked ? "parcial " : "") + "do Harpia Elite | " + dateText(day) + " (Brasília)";
  const message = [header, "", ...rows.map(r => "Sinal " + r.number.toLocaleString("pt-BR") + " · " + r.asset + " | " +
    (r.usd === null || r.pips === null ? r.state : money.format(r.usd) + " | " + number.format(r.pips) + " pips")),
    "", totals.confirmed ? "Total realizado conciliado: " + money.format(totals.usd) + " | " + number.format(totals.pips) + " pips" : "Total realizado: sem fechamentos conciliados.",
    "Os sinais em aberto não entram no total."
  ].join("\n");
  return (
    <section className="space-y-4 text-paper">
      <p>Cole apenas os sinais efetivamente publicados no grupo Elite: os de hoje, os ainda ativos e os que fecharam na data selecionada. Use a mensagem original de cada sinal, sem dados de membros.</p>
      {unavailable && <p role="alert">O Admin não carregou a base completa. O relatório não pode ser copiado.</p>}
      <label className="block">Dia do resultado (Brasília)<input type="date" value={day} onChange={e => {setDay(e.target.value); setConfirmed(false); setCopied("");}} className={field} /></label>
      <label className="block">Mensagens originais do Elite<textarea value={messages} onChange={e=>{setMessages(e.target.value);setConfirmed(false);setCopied("");}} rows={6} maxLength={20000} placeholder={"Sinal: 1001\nXAU/USD COMPRA 2500.00\nTake Profit: 2506.00\nStop Loss: 2494.00"} className={field} /></label>
      <label className="block">Fechamentos verificados na data, um por linha (número; USD realizado; pips)<textarea value={evidence} onChange={e => {setEvidence(e.target.value);setConfirmed(false);setCopied("");}} rows={4} maxLength={10000} placeholder="1001; 60,00; 60" className={field} /></label>
      <label className="flex gap-2"><input type="checkbox" checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);setCopied("");}} /> Conferi data, número, fechamento real, resultado em USD e pips no histórico. Não usei P/L em aberto nem inferi fechamento por TP ou SL.</label>
      {!!badSignals && <p role="alert">{badSignals} mensagem(ns) com formato inválido, número ausente ou mais de um ativo.</p>}
      {!!errors.length && <p role="alert">{errors.join(" · ")}</p>}
      {!!orphanClosings.length && <p role="alert">Falta mensagem original do Elite para {orphanClosings.join(", ")}.</p>}
      {rows.length > 0 && <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <caption className="text-left">Conciliação com o cadastro</caption>
        <thead><tr>{["Sinal","Ativo","Estado","USD","Pips"].map(s=><th key={s} className="p-2" scope="col">{s}</th>)}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.number} className="border-t border-line/20">
          <td className="p-2">{r.number.toLocaleString("pt-BR")}</td><td className="p-2">{r.asset}</td><td className="p-2">{r.state}</td><td className="p-2">{r.usd === null ? "—" : money.format(r.usd)}</td><td className="p-2">{r.pips === null ? "—" : number.format(r.pips)}</td>
        </tr>)}</tbody>
      </table></div>}
      <label className="block">Rascunho privado para aprovação<textarea readOnly rows={8} value={rows.length ? message : ""} className={field} /></label>
      <button type="button" disabled={blocked || rows.length === 0} className="rounded border border-line/30 px-4 py-2 disabled:opacity-50" onClick={async () => {
        try { await navigator.clipboard.writeText(message); setCopied("Rascunho copiado. Revise e aprove antes de enviar."); }
        catch { setCopied("Não consegui copiar. Selecione o texto do rascunho."); }
      }}>Copiar rascunho</button>
      <p role="status">{copied}</p>
      <p className="text-sm">Esta tela não grava ordens, não publica no site e não envia ao WhatsApp. Corrija divergências em Operações antes de fechar o total.</p>
    </section>
  );
}
