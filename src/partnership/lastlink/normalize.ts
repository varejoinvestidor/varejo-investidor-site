export type NormalizedCharge = {
  externalId: string;
  eventId: string | null;
  eventName: string | null;
  eventAt: string | null;
  isTest: boolean;
  productId: string | null;
  productName: string | null;
  buyerId: string | null;
  buyerName: string | null;
  buyerEmail: string | null;
  orderedAt: string | null;
  paidAt: string | null;
  grossAmount: number | null;
  paidAmount: number | null;
  currency: string | null;
  paymentMethod: string | null;
  installments: number | null;
  recurrence: string | null;
  renewalNumber: number | null;
  renewal: boolean;
  affiliateId: string | null;
  affiliateName: string | null;
  affiliateEmail: string | null;
  commissionPercent: number | null;
  affiliateCommission: number | null;
  coproducerCommission: number | null;
  creatorCommission: number | null;
  platformFee: number | null;
  netAmount: number | null;
  refundAmount: number | null;
  chargebackAmount: number | null;
  receivedAmount: number | null;
  coproducers: unknown[] | null;
  commissions: unknown | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  src: string | null;
  sck: string | null;
  vtid: string | null;
  country: string | null;
  language: string | null;
  statusRaw: string | null;
  paymentId: string | null;
  orderId: string | null;
  refunded: boolean;
  chargeback: boolean;
  fieldsPresent: string[];
};

const RENEWAL_EVENTS = new Set(["recurrent_payment", "subscription_renewal_approved"]);
const REFUND_EVENTS = new Set(["payment_refund", "refund", "refund_requested"]);
const CHARGEBACK_EVENTS = new Set(["payment_chargeback"]);

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function at(root: unknown, path: string): unknown {
  let current = root;
  for (const part of path.split(".")) {
    const node = record(current);
    if (!node || !(part in node)) return undefined;
    current = node[part];
  }
  return current;
}

function textAt(root: unknown, paths: string[]) {
  for (const path of paths) {
    const value = at(root, path);
    if (typeof value === "string" && value.trim()) return { path, value: value.trim() };
    if (typeof value === "number" && Number.isFinite(value)) return { path, value: String(value) };
  }
  return null;
}

function numberAt(root: unknown, paths: string[]) {
  for (const path of paths) {
    const value = at(root, path);
    if (typeof value === "number" && Number.isFinite(value)) return { path, value };
    if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) return { path, value: Number(value) };
  }
  return null;
}

function boolAt(root: unknown, paths: string[]) {
  for (const path of paths) {
    const value = at(root, path);
    if (typeof value === "boolean") return { path, value };
  }
  return null;
}

function utmValue(source: Record<string, unknown> | null, names: string[]) {
  if (!source) return null;
  for (const name of names) {
    const value = source[name];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function productFrom(root: unknown) {
  const products = at(root, "Data.Products");
  const first = Array.isArray(products) ? record(products[0]) : null;
  const id = textAt(first, ["Id", "id"]) ?? textAt(root, ["Data.Product.Id", "productId", "product_id", "ProductId"]);
  const name = textAt(first, ["Name", "name"]) ?? textAt(root, ["Data.Product.Name", "productName", "product", "ProductName", "name"]);
  return { id, name };
}

function affiliateFrom(root: unknown) {
  const node = record(at(root, "Data.Purchase.Affiliate")) ?? record(at(root, "Data.Affiliate")) ?? record(at(root, "affiliate"));
  if (node) {
    return {
      id: textAt(node, ["Id", "id", "AffiliateId"]),
      name: textAt(node, ["Name", "name"]),
      email: textAt(node, ["Email", "email"]),
      percent: numberAt(node, ["Percent", "percent", "CommissionPercent"]),
      commission: numberAt(node, ["Commission", "commission", "Amount", "Value"]),
    };
  }
  const code = textAt(root, ["affiliate_id", "affiliateId", "AffiliateId", "affiliate_code", "affiliate"]);
  return { id: code, name: null, email: null, percent: null, commission: null };
}

function coproducersFrom(root: unknown) {
  const value = at(root, "Data.Purchase.Coproducers") ?? at(root, "Data.Coproducers") ?? at(root, "coproducers") ?? at(root, "Coproducers");
  if (!Array.isArray(value)) return { list: null, commission: null };
  let commission: number | null = null;
  for (const item of value) {
    const amount = numberAt(item, ["Commission", "commission", "Amount", "Value"]);
    if (amount) commission = (commission ?? 0) + amount.value;
  }
  return { list: value, commission };
}

export function normalizeCharge(payload: unknown): NormalizedCharge | null {
  const root = record(payload);
  if (!root) return null;
  const eventName = textAt(root, ["Event", "event"]);
  const isWebhook = Boolean(eventName);
  const charge = textAt(
    root,
    isWebhook
      ? ["Data.Purchase.PaymentId", "Data.Purchase.Id", "Data.Purchase.OrderId", "Data.Order.Id", "Data.SubscriptionId"]
      : ["id", "Id", "chargeId", "charge_id", "ChargeId", "paymentId", "payment_id", "PaymentId", "orderId", "order_id", "OrderId"],
  );
  if (!charge) return null;

  const present: string[] = [charge.path];
  const takeText = (paths: string[]) => {
    const found = textAt(root, paths);
    if (!found) return null;
    present.push(found.path);
    return found.value;
  };
  const takeNumber = (paths: string[]) => {
    const found = numberAt(root, paths);
    if (!found) return null;
    present.push(found.path);
    return found.value;
  };
  const product = productFrom(root);
  if (product.id) present.push(product.id.path);
  if (product.name) present.push(product.name.path);
  const affiliate = affiliateFrom(root);
  for (const found of [affiliate.id, affiliate.name, affiliate.email, affiliate.percent, affiliate.commission]) {
    if (found) present.push(`affiliate:${found.path}`);
  }
  const coproducers = coproducersFrom(root);
  const utm = record(at(root, "Data.Utm")) ?? record(at(root, "utm")) ?? record(at(root, "Utm"));
  const eventKey = eventName?.value.toLowerCase() ?? "";
  const refunded = Boolean(boolAt(root, ["refunded", "Refunded"])?.value) || REFUND_EVENTS.has(eventKey);
  const chargeback = Boolean(boolAt(root, ["chargeback", "Chargeback"])?.value) || CHARGEBACK_EVENTS.has(eventKey);
  const renewalFlag = boolAt(root, ["renewal", "Renewal"]);
  const renewal = Boolean(renewalFlag?.value) || RENEWAL_EVENTS.has(eventKey);

  return {
    externalId: charge.value,
    eventId: isWebhook ? (textAt(root, ["Id", "id"])?.value ?? null) : null,
    eventName: eventName?.value ?? null,
    eventAt: takeText(["CreatedAt", "createdAt", "created_at"]),
    isTest: Boolean(boolAt(root, ["IsTest", "isTest"])?.value),
    productId: product.id?.value ?? null,
    productName: product.name?.value ?? null,
    buyerId: takeText(["Data.Buyer.Id", "Data.Member.Id", "buyerId", "customerId"]),
    buyerName: takeText(["Data.Buyer.Name", "buyerName", "customerName", "buyer"]),
    buyerEmail: takeText(["Data.Buyer.Email", "Data.Member.Email", "buyerEmail", "customerEmail", "email"]),
    orderedAt: takeText(["Data.Purchase.CreatedAt", "createdAt", "created_at", "ordered_at", "CreatedAt"]),
    paidAt: takeText(["Data.Purchase.PaymentDate", "paidAt", "paid_at"]),
    grossAmount: takeNumber(["Data.Purchase.OriginalPrice.Value", "gross_amount", "grossAmount", "originalAmount"]),
    paidAmount: takeNumber(["Data.Purchase.Price.Value", "paid_amount", "paidAmount", "amount"]),
    currency: takeText(["Data.Purchase.Price.Currency", "Data.Purchase.OriginalPrice.Currency", "currency", "Currency"]),
    paymentMethod: takeText(["Data.Purchase.Payment.PaymentMethod", "paymentMethod", "payment_method"]),
    installments: takeNumber(["Data.Purchase.Payment.Installments", "installments", "Installments"]),
    recurrence: takeText(["Data.Purchase.Recurrency", "Data.Subscription.Recurrency", "recurrence"]),
    renewalNumber: takeNumber(["Data.Purchase.RecurrenceNumber", "renewalNumber", "renewal_number"]),
    renewal,
    affiliateId: affiliate.id?.value ?? null,
    affiliateName: affiliate.name?.value ?? null,
    affiliateEmail: affiliate.email?.value ?? null,
    commissionPercent: affiliate.percent?.value ?? takeNumber(["commission_percent", "commissionPercent"]),
    affiliateCommission: affiliate.commission?.value ?? takeNumber(["affiliate_commission", "affiliateCommission"]),
    coproducerCommission: coproducers.commission ?? takeNumber(["coproducer_commission", "coproducerCommission"]),
    creatorCommission: takeNumber(["creator_commission", "creatorCommission", "Data.Purchase.CreatorCommission"]),
    platformFee: takeNumber(["Data.Purchase.Fee", "Data.Purchase.Fees", "platform_fee", "platformFee", "fees"]),
    netAmount: takeNumber(["Data.Purchase.NetValue", "net_amount", "netAmount"]),
    refundAmount: takeNumber(["refund_amount", "refundAmount", "Data.Purchase.RefundAmount"]),
    chargebackAmount: takeNumber(["chargeback_amount", "chargebackAmount"]),
    receivedAmount: takeNumber(["received_amount", "receivedAmount", "Data.Purchase.ReceivedAmount"]),
    coproducers: coproducers.list,
    commissions: at(root, "Data.Purchase.Commissions") ?? at(root, "commissions") ?? null,
    utmSource: utmValue(utm, ["source", "Source", "utm_source"]) ?? takeText(["utm_source"]),
    utmMedium: utmValue(utm, ["medium", "Medium", "utm_medium"]) ?? takeText(["utm_medium"]),
    utmCampaign: utmValue(utm, ["campaign", "Campaign", "utm_campaign"]) ?? takeText(["utm_campaign", "campaign"]),
    utmTerm: utmValue(utm, ["term", "Term", "utm_term"]) ?? takeText(["utm_term"]),
    utmContent: utmValue(utm, ["content", "Content", "utm_content"]) ?? takeText(["utm_content"]),
    src: utmValue(utm, ["src", "Src"]) ?? takeText(["src"]),
    sck: utmValue(utm, ["sck", "Sck"]) ?? takeText(["sck"]),
    vtid: utmValue(utm, ["vtid", "Vtid"]) ?? takeText(["vtid"]),
    country: takeText(["country", "Country", "Data.Buyer.Address.Country"]),
    language: takeText(["language", "Language"]),
    statusRaw: takeText(["status", "Status", "payment_status", "paymentStatus", "Data.Purchase.Status", "Data.Purchase.Payment.Status"]) ?? eventName?.value ?? null,
    paymentId: takeText(["Data.Purchase.PaymentId", "paymentId", "payment_id", "PaymentId"]),
    orderId: takeText(["Data.Purchase.OrderId", "orderId", "order_id", "OrderId"]),
    refunded,
    chargeback,
    fieldsPresent: present,
  };
}

export function responseShape(body: unknown) {
  const root = record(body);
  const keys = root ? Object.keys(root) : Array.isArray(body) ? ["[]"] : [];
  const listKey = ["data", "items", "charges", "results", "records"].find((key) => Array.isArray(root?.[key]));
  const first = listKey ? record((root?.[listKey] as unknown[])[0]) : Array.isArray(body) ? record(body[0]) : null;
  return {
    keys,
    listKey: listKey ?? (Array.isArray(body) ? "[]" : null),
    itemKeys: first ? Object.keys(first) : [],
    count: listKey ? (root?.[listKey] as unknown[]).length : Array.isArray(body) ? body.length : 0,
  };
}

export function chargeItems(body: unknown): unknown[] {
  if (Array.isArray(body)) return body;
  const root = record(body);
  if (!root) return [];
  for (const key of ["data", "items", "charges", "results", "records"]) {
    if (Array.isArray(root[key])) return root[key] as unknown[];
  }
  return [];
}

export function nextPageUrl(body: unknown) {
  const root = record(body);
  if (!root) return null;
  const candidates = [root.next, record(root.links)?.next, record(root.paging)?.next, record(root.pagination)?.next];
  for (const candidate of candidates) {
    if (typeof candidate !== "string" || !candidate.startsWith("https://api.lastlink.com/")) continue;
    return candidate;
  }
  return null;
}
