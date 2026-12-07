import Link from "next/link";
import { notFound } from "next/navigation";
import { partnershipDb } from "../../../../../../src/partnership/db";
import { associateLastlinkPartner } from "../../../../../../src/partnership/lastlink/actions";
import { requirePartnershipRestrictedPage } from "../../../../../../src/publisher/admin/requireAdminPage";
import { ActionForm, DataTable, Field, SelectField } from "../../../../../../src/partnership/ui";

function line(label: string, value: unknown) {
  return (
    <div className="border-b border-line/10 py-2">
      <p className="text-xs uppercase tracking-wider text-paper/45">{label}</p>
      <p className="mt-1 text-sm text-paper">{value == null || value === "" ? "não informado" : String(value)}</p>
    </div>
  );
}

export default async function LastlinkSalePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  await requirePartnershipRestrictedPage();
  const gate = await partnershipDb(true);
  if (!gate.db) return <p className="text-sm text-paper/70">{gate.error}</p>;
  const { data: order } = await gate.db.from("partnership_lastlink_orders").select("*").eq("id", params.id).maybeSingle();
  if (!order) notFound();
  const [{ data: partners }, { data: events }, { data: changes }] = await Promise.all([
    gate.db.from("partnership_partners").select("id, name, kind").order("name").limit(300),
    gate.db.from("partnership_lastlink_events").select("external_id, event_name, process_status, received_at, last_error").eq("charge_external_id", order.external_id).order("received_at", { ascending: false }).limit(40),
    gate.db.from("partnership_lastlink_changes").select("field, previous, next, source, created_at").eq("external_id", order.external_id).order("created_at", { ascending: false }).limit(40),
  ]);
  const fields: [string, unknown][] = [
    ["Identificador", order.external_id],
    ["Pagamento", order.payment_id],
    ["Pedido", order.order_id],
    ["Produto", order.product],
    ["ID do produto", order.product_id],
    ["Cliente", order.buyer],
    ["E-mail do cliente", order.buyer_email],
    ["Data", order.ordered_at],
    ["Pagamento em", order.paid_at],
    ["Valor bruto", order.gross_amount],
    ["Valor pago", order.paid_amount],
    ["Moeda", order.currency],
    ["Taxa da plataforma", order.platform_fee],
    ["Comissão do afiliado", order.affiliate_commission],
    ["Comissão dos coprodutores", order.coproducer_commission],
    ["Comissão do criador", order.creator_commission],
    ["Valor líquido informado", order.net_amount],
    ["Reembolso", order.refund_amount],
    ["Chargeback", order.chargeback_amount],
    ["Valor recebido informado", order.received_amount],
    ["Status", order.status_raw],
    ["Método", order.payment_method],
    ["Parcelas", order.installments],
    ["Recorrência", order.recurrence],
    ["Renovação", order.renewal ? "sim" : "não"],
    ["Número da renovação", order.renewal_number],
    ["Afiliado Lastlink", order.affiliate_id],
    ["Nome do afiliado", order.affiliate_name],
    ["E-mail do afiliado", order.affiliate_email],
    ["Percentual informado", order.commission_percent],
    ["Parceiro interno", order.partner_id ? order.partner_id : "Parceiro não associado"],
    ["Líder desta venda", order.leader_id || "não atribuído"],
    ["Líder sugerido pela hierarquia, sem comissão", order.suggested_leader_id],
    ["UTM source", order.utm_source],
    ["UTM medium", order.utm_medium],
    ["UTM campaign", order.utm_campaign],
    ["UTM term", order.utm_term],
    ["UTM content", order.utm_content],
    ["SRC", order.src],
    ["SCK", order.sck],
    ["VTID", order.vtid],
    ["País", order.country],
    ["Idioma", order.language],
    ["Origem do registro", order.source],
    ["Campos presentes", Array.isArray(order.fields_present) ? order.fields_present.join(", ") : null],
  ];
  const options = (partners ?? []).map((partner) => ({ value: String(partner.id), label: `${partner.name} (${partner.kind})` }));
  return (
    <div className="space-y-8">
      <Link href="/admin/partnership/lastlink" className="text-xs font-bold uppercase tracking-wider text-gold">
        Voltar para Sales Intelligence
      </Link>
      <h2 className="font-serif text-3xl text-paper">Venda {String(order.external_id)}</h2>
      <div className="grid gap-x-8 md:grid-cols-2">{fields.map(([label, value]) => <div key={label}>{line(label, value)}</div>)}</div>
      <section className="admin-panel p-5">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider">Associação</h3>
        <p className="mb-3 text-xs leading-5 text-paper/55">A associação não altera valores financeiros nem cria comissão de líder.</p>
        <ActionForm action={associateLastlinkPartner} submit="Salvar associação">
          <input type="hidden" name="id" value={String(order.id)} />
          <div className="grid gap-3 md:grid-cols-2">
            <SelectField name="partner_id" label="Parceiro" options={[{ value: "", label: "Parceiro não associado" }, ...options]} />
            <SelectField name="leader_id" label="Líder contratado nesta venda" options={[{ value: "", label: "Sem líder nesta venda" }, ...options.filter((option) => option.label.includes("(leader)"))]} />
            <Field name="note" label="Justificativa" />
          </div>
        </ActionForm>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider">Eventos</h3>
        <DataTable
          columns={[
            { key: "received_at", label: "Recebido" },
            { key: "event_name", label: "Evento" },
            { key: "process_status", label: "Processamento" },
            { key: "last_error", label: "Erro" },
          ]}
          rows={events ?? []}
        />
        <p className="mt-2 text-xs text-paper/50">A ficha lista os eventos cujo identificador coincide com a cobrança. Eventos sem esse vínculo ficam na conciliação.</p>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider">Histórico de alterações</h3>
        <DataTable
          columns={[
            { key: "created_at", label: "Quando" },
            { key: "field", label: "Campo" },
            { key: "previous", label: "Antes" },
            { key: "next", label: "Depois" },
            { key: "source", label: "Origem" },
          ]}
          rows={changes ?? []}
        />
      </section>
    </div>
  );
}
