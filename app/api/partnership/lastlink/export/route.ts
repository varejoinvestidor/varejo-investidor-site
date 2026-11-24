import { NextResponse } from "next/server";
import { partnershipDb } from "../../../../../src/partnership/db";

function cell(value: unknown) {
  const text = value == null ? "" : String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const gate = await partnershipDb(true);
  if (!gate.db) return NextResponse.json({ ok: false, error: gate.error ?? "Sem acesso." }, { status: 403 });
  const url = new URL(request.url);
  let query = gate.db.from("partnership_lastlink_orders").select("*").order("ordered_at", { ascending: false }).limit(5000);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const product = url.searchParams.get("product");
  const status = url.searchParams.get("status");
  const affiliate = url.searchParams.get("affiliate");
  const leader = url.searchParams.get("leader");
  const country = url.searchParams.get("country");
  const language = url.searchParams.get("language");
  const method = url.searchParams.get("method");
  if (from) query = query.gte("ordered_at", from);
  if (to) query = query.lte("ordered_at", `${to}T23:59:59`);
  if (product) query = query.ilike("product", `%${product}%`);
  if (status) query = query.eq("status_raw", status);
  if (affiliate) query = query.eq("affiliate_id", affiliate);
  if (leader) query = query.eq("leader_id", leader);
  if (country) query = query.eq("country", country);
  if (language) query = query.eq("language", language);
  if (method) query = query.eq("payment_method", method);
  const { data, error } = await query;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  const columns = [
    "ordered_at",
    "external_id",
    "product",
    "buyer",
    "buyer_email",
    "gross_amount",
    "paid_amount",
    "status_raw",
    "payment_method",
    "affiliate_id",
    "affiliate_commission",
    "coproducer_commission",
    "creator_commission",
    "utm_source",
    "utm_campaign",
  ];
  const rows = (data ?? []).map((row) => columns.map((column) => cell(row[column])).join(","));
  const csv = [columns.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=lastlink-vendas.csv",
    },
  });
}
