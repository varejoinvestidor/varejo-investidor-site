import Link from "next/link";
import { partnershipDb } from "../../../../../src/partnership/db";
import { associateLastlinkPartner, syncLastlink, testLastlinkConnection } from "../../../../../src/partnership/lastlink/actions";
import { lastlinkConfigured, productionSyncEnabled } from "../../../../../src/partnership/lastlink/client";
import { byDay, byMonth, countBucket, grouped, moneyLabel, salesBucket, type SalesOrder } from "../../../../../src/partnership/lastlink/metrics";
import { saveLastlinkRule } from "../../../../../src/partnership/actions";
import { requirePartnershipRestrictedPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { ActionForm, DataTable, Field, SelectField } from "../../../../../src/partnership/ui";

function maskEmail(value: unknown) {
  const email = String(value ?? "");
  const at = email.indexOf("@");
  if (at < 1) return email || "não informado";
  return `${email.slice(0, 1)}***${email.slice(at)}`;
}

function Bars({ title, rows }: { title: string; rows: { label: string; value: number }[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <section className="admin-panel p-4">
      <h3 className="text-sm font-bold uppercase tracking-wider">{title}</h3>
      {rows.length ? (
        <ul className="mt-3 space-y-2">
          {rows.map((row) => (
            <li key={row.label}>
              <div className="flex justify-between gap-3 text-xs text-paper/70">
                <span>{row.label}</span>
                <span>{row.value}</span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-white/10">
                <div className="h-1.5 rounded bg-gold" style={{ width: `${Math.max(4, (row.value / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-paper/55">Sem dados importados para este recorte.</p>
      )}
    </section>
  );
}

export default async function LastlinkPage(
  props: {
    searchParams?: Promise<Record<string, string | undefined>>;
  }
) {
  const searchParams = await props.searchParams;
  await requirePartnershipRestrictedPage();
  const gate = await partnershipDb(true);
  const filters = {
    from: searchParams?.from ?? "",
    to: searchParams?.to ?? "",
    product: searchParams?.product ?? "",
    status: searchParams?.status ?? "",
    affiliate: searchParams?.affiliate ?? "",
    leader: searchParams?.leader ?? "",
    country: searchParams?.country ?? "",
    language: searchParams?.language ?? "",
    method: searchParams?.method ?? "",
  };
  let orders: SalesOrder[] = [];
  let runs: SalesOrder[] = [];
  let partners: SalesOrder[] = [];
  let rules: SalesOrder[] = [];
  let findings: SalesOrder[] = [];
  let schemaError = gate.error;
  if (gate.db) {
    let query = gate.db.from("partnership_lastlink_orders").select("*").order("ordered_at", { ascending: false }).limit(1000);
    if (filters.from) query = query.gte("ordered_at", filters.from);
    if (filters.to) query = query.lte("ordered_at", `${filters.to}T23:59:59`);
    if (filters.product) query = query.ilike("product", `%${filters.product}%`);
    if (filters.status) query = query.eq("status_raw", filters.status);
    if (filters.affiliate) query = query.eq("affiliate_id", filters.affiliate);
    if (filters.leader) query = query.eq("leader_id", filters.leader);
    if (filters.country) query = query.eq("country", filters.country);
    if (filters.language) query = query.eq("language", filters.language);
    if (filters.method) query = query.eq("payment_method", filters.method);
    const [orderResult, runResult, partnerResult, ruleResult, findingResult] = await Promise.all([
      query,
      gate.db.from("partnership_lastlink_sync_runs").select("*").order("started_at", { ascending: false }).limit(12),
      gate.db.from("partnership_partners").select("id, name, kind").order("name").limit(300),
      gate.db.from("partnership_lastlink_rules").select("*").order("created_at", { ascending: false }).limit(40),
      gate.db.from("partnership_lastlink_findings").select("*").order("created_at", { ascending: false }).limit(12),
    ]);
    schemaError = orderResult.error?.message ?? runResult.error?.message ?? schemaError;
    orders = (orderResult.data ?? []) as SalesOrder[];
    runs = (runResult.data ?? []) as SalesOrder[];
    partners = (partnerResult.data ?? []) as SalesOrder[];
    rules = (ruleResult.data ?? []) as SalesOrder[];
    findings = (findingResult.data ?? []) as SalesOrder[];
  }
  const commercial = orders.filter((order) => order.is_test !== true);
  const approved = commercial.filter((order) => salesBucket(order) === "approved");
  const cards = [
    ["Vendas importadas", String(commercial.length)],
    ["Vendas aprovadas", String(countBucket(commercial, "approved"))],
    ["Vendas pendentes", String(countBucket(commercial, "pending"))],
    ["Vendas canceladas", String(countBucket(commercial, "canceled"))],
    ["Reembolsos", String(countBucket(commercial, "refunded"))],
    ["Chargebacks", String(countBucket(commercial, "chargeback"))],
    ["Receita bruta informada", moneyLabel(approved, "gross_amount")],
    ["Valor pago informado", moneyLabel(approved, "paid_amount")],
    ["Comissão de afiliados informada", moneyLabel(approved, "affiliate_commission")],
    ["Comissão de coprodutores informada", moneyLabel(approved, "coproducer_commission")],
    ["Comissão do criador informada", moneyLabel(approved, "creator_commission")],
    ["Receita líquida informada", moneyLabel(approved, "net_amount")],
  ];
  const received = moneyLabel(approved, "received_amount");
  const exportQuery = new URLSearchParams(Object.entries(filters).filter((entry) => entry[1])).toString();
  const renewalRows = [
    { label: "Novas vendas", value: commercial.filter((order) => order.renewal !== true).length },
    { label: "Renovações", value: commercial.filter((order) => order.renewal === true).length },
  ];
  const leaderNames = new Map(partners.map((partner) => [String(partner.id), String(partner.name)]));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-paper">Lastlink | Sales Intelligence</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-paper/70">
          A Lastlink é a fonte oficial das vendas e das comissões processadas na plataforma. Este painel só mostra o que foi importado. Venda pendente não entra como receita recebida, e comissão informada não é tratada como comissão paga.
        </p>
      </div>
      {schemaError ? (
        <p className="rounded border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-paper/80">
          Banco do Partnership ainda sem as tabelas Lastlink. Aplique as migrations antes de sincronizar. {schemaError}
        </p>
      ) : null}
      <section className="admin-panel grid gap-3 p-5 md:grid-cols-2">
        <p className="text-sm text-paper/75">Credenciais OAuth no servidor: {lastlinkConfigured() ? "configuradas" : "ausentes"}</p>
        <p className="text-sm text-paper/75">Sincronização de produção: {productionSyncEnabled() ? "ligada" : "desligada"}</p>
        <p className="text-sm text-paper/75">Última sincronização: {runs[0]?.finished_at ? String(runs[0].finished_at) : "nenhuma"}</p>
        <p className="text-sm text-paper/75">Status da última execução: {runs[0]?.status ? String(runs[0].status) : "sem teste"}</p>
        <p className="text-sm text-paper/75 md:col-span-2">Webhook: POST /api/partnership/lastlink. A Lastlink autentica com o token do webhook, comparado no servidor com LASTLINK_WEBHOOK_SECRET. Eventos documentados para marcar no produto: compra completa, pagamento recorrente, fatura criada, pedido cancelado, pedido expirado, reembolso, chargeback, reembolso solicitado e fim do prazo de reembolso.</p>
        <ActionForm action={testLastlinkConnection} submit="Testar conexão">
          <p className="text-xs leading-5 text-paper/55">O teste autentica e lê uma página de cobranças. Não grava vendas e não liga a importação.</p>
        </ActionForm>
        <ActionForm action={syncLastlink} submit="Importar">
          <div className="grid gap-3 md:grid-cols-3">
            <SelectField
              name="mode"
              label="Modo"
              options={[
                { value: "historical", label: "Histórico" },
                { value: "incremental", label: "Atualização" },
                { value: "reprocess", label: "Reprocessar" },
              ]}
            />
            <Field name="from" label="Do dia" type="date" />
            <Field name="to" label="Até o dia" type="date" />
          </div>
          <p className="text-xs leading-5 text-paper/55">
            O filtro de período da API não está documentado, então a data filtra os registros já reconhecidos depois da consulta. Nenhuma sincronização apaga o histórico.
          </p>
        </ActionForm>
      </section>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="admin-panel p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-paper/50">{label}</p>
            <p className="mt-2 text-lg text-paper">{value}</p>
          </article>
        ))}
        <article className="admin-panel p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-paper/50">Valor recebido informado</p>
          <p className="mt-2 text-lg text-paper">{received}</p>
        </article>
      </section>
      <form className="grid gap-2 md:grid-cols-3" method="get">
        <Field name="from" label="Período inicial" type="date" defaultValue={filters.from} />
        <Field name="to" label="Período final" type="date" defaultValue={filters.to} />
        <Field name="product" label="Produto" defaultValue={filters.product} />
        <Field name="status" label="Status retornado" defaultValue={filters.status} />
        <Field name="affiliate" label="ID do afiliado Lastlink" defaultValue={filters.affiliate} />
        <Field name="leader" label="ID interno do líder" defaultValue={filters.leader} />
        <Field name="language" label="Idioma" defaultValue={filters.language} />
        <Field name="country" label="País" defaultValue={filters.country} />
        <Field name="method" label="Método de pagamento" defaultValue={filters.method} />
        <button className="w-fit rounded border border-line/25 px-3 py-2 text-xs font-bold uppercase">Filtrar</button>
        <Link href={`/api/partnership/lastlink/export${exportQuery ? `?${exportQuery}` : ""}`} className="w-fit rounded border border-line/25 px-3 py-2 text-xs font-bold uppercase">
          Exportar CSV
        </Link>
      </form>
      <div className="grid gap-4 lg:grid-cols-2">
        <Bars title="Vendas por dia" rows={byDay(commercial)} />
        <Bars title="Vendas por mês" rows={byMonth(commercial)} />
        <Bars title="Vendas por produto" rows={grouped(commercial, "product")} />
        <Bars title="Vendas por país" rows={grouped(commercial, "country")} />
        <Bars title="Vendas por idioma" rows={grouped(commercial, "language")} />
        <Bars title="Vendas por afiliado" rows={grouped(commercial, "affiliate_name").length ? grouped(commercial, "affiliate_name") : grouped(commercial, "affiliate_id")} />
        <Bars
          title="Vendas por líder associado"
          rows={grouped(
            commercial.map((order) => ({ ...order, leader_label: leaderNames.get(String(order.leader_id ?? "")) || "" })),
            "leader_label",
          )}
        />
        <Bars title="Novas vendas e renovações" rows={renewalRows} />
        <Bars title="Vendas por método de pagamento" rows={grouped(commercial, "payment_method")} />
        <Bars title="Receita por período" rows={byMonth(approved).map((row) => ({ ...row, label: `${row.label}` }))} />
      </div>
      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider">Vendas</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-line/15 text-xs uppercase tracking-wider text-paper/50">
                {["Data", "Venda", "Produto", "Cliente", "Bruto", "Pago", "Status", "Pagamento", "Afiliado", "Comissão", "UTM"].map((label) => (
                  <th key={label} className="px-2 py-2 font-semibold">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {commercial.length ? commercial.slice(0, 80).map((order) => (
                <tr key={String(order.id)} className="border-b border-line/10">
                  <td className="px-2 py-2">{String(order.ordered_at ?? order.paid_at ?? "não informado").slice(0, 10)}</td>
                  <td className="px-2 py-2">
                    <Link href={`/admin/partnership/lastlink/${order.id}`} className="text-gold">{String(order.external_id)}</Link>
                  </td>
                  <td className="px-2 py-2">{String(order.product ?? "não informado")}</td>
                  <td className="px-2 py-2">{maskEmail(order.buyer_email)}</td>
                  <td className="px-2 py-2">{order.gross_amount == null ? "não informado" : String(order.gross_amount)}</td>
                  <td className="px-2 py-2">{order.paid_amount == null ? "não informado" : String(order.paid_amount)}</td>
                  <td className="px-2 py-2">{String(order.status_raw ?? "não informado")}</td>
                  <td className="px-2 py-2">{String(order.payment_method ?? "não informado")}</td>
                  <td className="px-2 py-2">{order.partner_id ? String(order.affiliate_name || order.affiliate_id) : "Parceiro não associado"}</td>
                  <td className="px-2 py-2">{order.affiliate_commission == null ? "não informado" : String(order.affiliate_commission)}</td>
                  <td className="px-2 py-2">{String(order.utm_source || order.utm_campaign || "não informado")}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={11} className="px-2 py-4 text-paper/60">Nenhuma venda importada.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider">Histórico das importações</h3>
        <DataTable
          columns={[
            { key: "started_at", label: "Início" },
            { key: "mode", label: "Modo" },
            { key: "status", label: "Status" },
            { key: "imported", label: "Importados" },
            { key: "updated", label: "Atualizados" },
            { key: "errors", label: "Erros" },
          ]}
          rows={runs}
        />
      </section>
      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider">Conciliação</h3>
        <DataTable columns={[{ key: "created_at", label: "Quando" }, { key: "kind", label: "Tipo" }, { key: "external_id", label: "Referência" }, { key: "detail", label: "Detalhe" }]} rows={findings} />
      </section>
      <section className="admin-panel p-5">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider">Associação manual</h3>
        <ActionForm action={associateLastlinkPartner} submit="Associar">
          <div className="grid gap-3 md:grid-cols-2">
            <Field name="id" label="ID interno da cobrança" />
            <SelectField name="partner_id" label="Parceiro interno" options={[{ value: "", label: "Sem associação" }, ...partners.map((partner) => ({ value: String(partner.id), label: `${partner.name} (${partner.kind})` }))]} />
            <SelectField name="leader_id" label="Líder interno, somente se contratado nesta venda" options={[{ value: "", label: "Sem líder nesta venda" }, ...partners.filter((partner) => partner.kind === "leader").map((partner) => ({ value: String(partner.id), label: String(partner.name) }))]} />
            <Field name="note" label="Justificativa" />
          </div>
        </ActionForm>
      </section>
      <section className="admin-panel p-5">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider">Regra contratual de comissão</h3>
        <p className="mb-3 text-xs leading-5 text-paper/55">Esta regra não substitui a comissão gravada pela Lastlink e não é somada como valor pago.</p>
        <ActionForm action={saveLastlinkRule}>
          <div className="grid gap-3 md:grid-cols-2">
            <SelectField name="product" label="Produto" options={[{ value: "elite", label: "Elite" }, { value: "formacao", label: "Formação Varejo Investidor" }, { value: "consultoria", label: "Consultoria" }]} />
            <SelectField name="rule_kind" label="Tipo" options={[{ value: "affiliate", label: "Afiliado" }, { value: "coproducer", label: "Coprodução" }, { value: "renewal", label: "Renovação" }, { value: "unattributed", label: "Venda sem afiliado" }]} />
            <Field name="campaign" label="Campanha" />
            <Field name="percent" label="Percentual contratual" type="number" />
            <Field name="valid_from" label="Vigência inicial" type="date" />
            <Field name="valid_until" label="Vigência final" type="date" />
            <Field name="notes" label="Observações" />
          </div>
        </ActionForm>
      </section>
      <DataTable columns={[{ key: "product", label: "Produto" }, { key: "rule_kind", label: "Regra" }, { key: "percent", label: "%" }, { key: "campaign", label: "Campanha" }, { key: "active", label: "Ativa" }]} rows={rules} />
    </div>
  );
}
