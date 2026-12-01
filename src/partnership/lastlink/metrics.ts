export type SalesOrder = Record<string, unknown>;

const APPROVED = new Set(["purchase_order_confirmed", "recurrent_payment", "subscription_renewal_approved", "aprovada", "approved", "paid", "pago"]);
const PENDING = new Set(["pendente", "pending", "purchase_request_confirmed", "invoice_created", "subscription_renewal_pending"]);
const CANCELED = new Set(["cancelada", "canceled", "cancelled", "purchase_request_canceled"]);
const EXPIRED = new Set(["expirada", "expired", "purchase_request_expired"]);
const REFUNDED = new Set(["reembolsada", "refunded", "payment_refund", "refund_requested"]);
const CHARGEBACK = new Set(["chargeback", "payment_chargeback"]);

export type SalesBucket = "approved" | "pending" | "canceled" | "expired" | "refunded" | "chargeback" | "unclassified";

export function salesBucket(order: SalesOrder): SalesBucket {
  if (order.chargeback === true) return "chargeback";
  if (order.refunded === true) return "refunded";
  const status = String(order.status_raw ?? order.payment_status ?? "").toLowerCase();
  if (CHARGEBACK.has(status)) return "chargeback";
  if (REFUNDED.has(status)) return "refunded";
  if (APPROVED.has(status)) return "approved";
  if (PENDING.has(status)) return "pending";
  if (CANCELED.has(status)) return "canceled";
  if (EXPIRED.has(status)) return "expired";
  return "unclassified";
}

function amount(order: SalesOrder, field: string) {
  const value = order[field];
  return typeof value === "number" ? value : typeof value === "string" && value && !Number.isNaN(Number(value)) ? Number(value) : null;
}

export function moneyByCurrency(orders: SalesOrder[], field: string, buckets: SalesBucket[]) {
  const totals = new Map<string, number>();
  let missing = 0;
  for (const order of orders) {
    if (order.is_test === true) continue;
    if (!buckets.includes(salesBucket(order))) continue;
    const value = amount(order, field);
    if (value == null) {
      missing += 1;
      continue;
    }
    const currency = String(order.currency || "sem moeda");
    totals.set(currency, (totals.get(currency) ?? 0) + value);
  }
  return { totals: [...totals.entries()], missing };
}

export function formatMoney(totals: [string, number][], missing: number) {
  if (!totals.length) return missing ? "não informado pela Lastlink" : "0";
  return totals.map(([currency, value]) => `${currency} ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`).join(" · ");
}

export function moneyLabel(orders: SalesOrder[], field: string) {
  const result = moneyByCurrency(orders, field, ["approved"]);
  return formatMoney(result.totals, result.missing);
}

export function countBucket(orders: SalesOrder[], bucket: SalesBucket) {
  return orders.filter((order) => order.is_test !== true && salesBucket(order) === bucket).length;
}

export function grouped(orders: SalesOrder[], field: string, limit = 8) {
  const counts = new Map<string, number>();
  for (const order of orders) {
    if (order.is_test === true) continue;
    const label = String(order[field] ?? "").trim();
    if (!label) continue;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, value]) => ({ label, value }));
}

export function byDay(orders: SalesOrder[]) {
  return grouped(
    orders.map((order) => ({ ...order, day: String(order.ordered_at ?? order.paid_at ?? "").slice(0, 10) })),
    "day",
    14,
  );
}

export function byMonth(orders: SalesOrder[]) {
  return grouped(
    orders.map((order) => ({ ...order, month: String(order.ordered_at ?? order.paid_at ?? "").slice(0, 7) })),
    "month",
    12,
  );
}
