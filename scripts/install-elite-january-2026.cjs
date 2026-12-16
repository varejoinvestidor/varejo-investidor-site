/**
 * Insere os sinais fechados de Janeiro/2026 lidos do histórico.
 * Uso: node scripts/install-elite-january-2026.cjs
 */
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const fs = require("fs");
const pg = require("pg");

function pair(symbol) {
  const t = symbol.toUpperCase();
  if (t === "USOIL") return "USOIL";
  if (t === "XAUUSD") return "XAU/USD";
  if (t.length === 6) return t.slice(0, 3) + "/" + t.slice(3);
  return t;
}

function label(pips) {
  const sign = pips > 0 ? "+" : pips < 0 ? "-" : "";
  const abs = Math.abs(pips);
  const body = Number.isInteger(abs) ? String(abs) : abs.toFixed(2).replace(".", ",");
  return sign + body + " pips";
}

/** [symbol, side, entry, exit, pips, 'YYYY-MM-DD HH:MM:SS'] */
const raw = [
  ["USDCAD", "buy", 1.37394, 1.3787, 345.25, "2026-01-05 11:13:02"],
  ["XAUUSD", "buy", 4414.03, 4418.52, 449, "2026-01-05 16:00:01"],
  ["GBPAUD", "buy", 2.02563, 1.99722, -1922.56, "2026-01-07 06:10:47"],
  ["GBPJPY", "buy", 211.745, 211.23, -329.26, "2026-01-07 07:35:01"],
  ["EURGBP", "buy", 0.86616, 0.86741, 168.44, "2026-01-07 17:57:37"],
  ["XAUUSD", "buy", 4452.3, 4454.89, 259, "2026-01-08 03:05:38"],
  ["AUDJPY", "buy", 105.425, 105.401, -15.31, "2026-01-08 03:08:28"],
  ["AUDUSD", "buy", 0.67245, 0.6708, -165, "2026-01-08 06:43:22"],
  ["EURNZD", "buy", 2.0238, 2.02836, 262.65, "2026-01-08 08:10:46"],
  ["XAUUSD", "sell", 4442.9, 4415.79, 2711, "2026-01-08 14:04:51"],
  ["USDJPY", "buy", 156.953, 157.168, 136.8, "2026-01-09 04:00:02"],
  ["USDJPY", "buy", 156.749, 157.459, 450.91, "2026-01-09 09:08:27"],
  ["XAUUSD", "buy", 4485.18, 4492.6, 742, "2026-01-09 16:55:12"],
  ["XAUUSD", "buy", 4495.26, 4515.72, 2046, "2026-01-09 17:40:00"],
  ["XAUUSD", "sell", 4613.61, 4620.16, -655, "2026-01-12 19:52:08"],
  ["XAUUSD", "buy", 4598.34, 4615.94, 1760, "2026-01-13 15:35:03"],
  ["XAUUSD", "buy", 4613.19, 4615.65, 246, "2026-01-13 16:08:12"],
  ["EURGBP", "sell", 0.86599, 0.86784, -248.35, "2026-01-14 00:11:05"],
  ["XAUUSD", "buy", 4598.61, 4602.09, 348, "2026-01-14 02:03:36"],
  ["AUDJPY", "buy", 106.514, 106.619, 65.96, "2026-01-14 05:33:58"],
  ["XAUUSD", "buy", 4605.98, 4599.17, -681, "2026-01-15 04:00:00"],
  ["XAUUSD", "buy", 4604.77, 4610.68, 591, "2026-01-15 04:09:50"],
  ["GBPNZD", "buy", 2.34113, 2.33466, -372.21, "2026-01-15 12:38:01"],
  ["XAUUSD", "sell", 4610.03, 4606.19, 384, "2026-01-15 18:40:36"],
  ["XAUUSD", "buy", 4621.59, 4609.89, -1170, "2026-01-15 18:33:06"],
  ["XAUUSD", "buy", 4616.32, 4620.05, 373, "2026-01-15 20:02:48"],
  ["XAUUSD", "buy", 4619.24, 4609.21, -1003, "2026-01-15 22:09:19"],
  ["USDCAD", "buy", 1.39076, 1.38951, -89.96, "2026-01-16 17:06:38"],
  ["XAUUSD", "buy", 4574.47, 4578.04, 357, "2026-01-16 18:04:24"],
  ["XAUUSD", "sell", 4588.45, 4583.64, 481, "2026-01-16 19:20:28"],
  ["EURUSD", "sell", 1.16347, 1.15964, 383, "2026-01-16 20:38:30"],
  ["GBPCAD", "buy", 1.86943, 1.85634, -940.82, "2026-01-19 00:01:02"],
  ["EURCHF", "buy", 0.93312, 0.92702, -763.97, "2026-01-19 01:24:19"],
  ["XAUUSD", "buy", 4663.46, 4657.39, -607, "2026-01-19 04:42:01"],
  ["XAUUSD", "buy", 4660.93, 4657.39, -354, "2026-01-19 04:42:01"],
  ["XAUUSD", "buy", 4671.96, 4664.74, -722, "2026-01-19 15:55:37"],
  ["CADCHF", "buy", 0.57701, 0.57232, -592.28, "2026-01-20 10:31:29"],
  ["USOIL", "buy", 59.329, 60.343, 1014, "2026-01-20 16:31:12"],
  ["EURNZD", "buy", 2.00355, 1.99928, -249.57, "2026-01-21 21:29:31"],
  ["XAUUSD", "sell", 4790.2, 4779.72, 1048, "2026-01-22 04:34:05"],
  ["USDJPY", "buy", 158.247, 158.579, 209.36, "2026-01-22 05:51:16"],
  ["XAUUSD", "sell", 4818.2, 4825.83, -763, "2026-01-22 16:00:23"],
  ["XAUUSD", "sell", 4822.36, 4827.79, -543, "2026-01-22 16:23:06"],
  ["AUDCHF", "buy", 0.53612, 0.54245, 800.99, "2026-01-23 14:56:18"],
  ["AUDJPY", "buy", 108.382, 108.22, -102.99, "2026-01-23 19:11:49"],
  ["USDCHF", "buy", 0.80681, 0.78033, -3393.44, "2026-01-23 23:26:54"],
  ["XAUUSD", "sell", 5046.21, 5051.86, -565, "2026-01-27 02:05:29"],
  ["XAUUSD", "buy", 5053.06, 5037.66, -1540, "2026-01-27 02:41:45"],
  ["XAUUSD", "buy", 5050.23, 5069.49, 1926, "2026-01-27 03:14:20"],
  ["XAUUSD", "sell", 5055.38, 5050.12, 526, "2026-01-27 04:03:00"],
  ["XAUUSD", "buy", 5063.24, 5077.04, 1380, "2026-01-27 04:41:05"],
  ["GBPJPY", "buy", 210.927, 210.598, -215.01, "2026-01-27 16:37:43"],
  ["XAUUSD", "buy", 5191.33, 5197.23, 590, "2026-01-28 03:36:55"],
  ["GBPJPY", "buy", 211.056, 210.181, -573.37, "2026-01-28 13:56:01"],
  ["XAUUSD", "sell", 5572.07, 5550.62, 2145, "2026-01-29 01:43:00"],
  ["XAUUSD", "buy", 5491.67, 5519.4, 2773, "2026-01-29 01:56:32"],
  ["XAUUSD", "sell", 5481.1, 5495.24, -1414, "2026-01-29 02:06:42"],
  ["XAUUSD", "sell", 5484.73, 5472.01, 1272, "2026-01-29 02:21:35"],
  ["GBPJPY", "buy", 211.833, 211.35, -316.04, "2026-01-29 02:33:07"],
  ["XAUUSD", "buy", 5500.61, 5512.15, 1154, "2026-01-29 02:33:28"],
  ["XAUUSD", "buy", 5508, 5513.12, 512, "2026-01-29 02:59:00"],
  ["XAUUSD", "buy", 5520.85, 5509.89, -1096, "2026-01-29 12:00:39"],
  ["XAUUSD", "buy", 5134.36, 5179.11, 4475, "2026-01-29 17:38:00"],
  ["XAUUSD", "buy", 5152.79, 5162.73, 994, "2026-01-29 17:45:56"],
  ["XAUUSD", "buy", 5196.72, 5250.73, 5401, "2026-01-29 18:05:43"],
  ["XAUUSD", "sell", 5335.74, 5353.54, -1780, "2026-01-29 19:26:04"],
  ["XAUUSD", "sell", 5383.26, 5369.89, 1337, "2026-01-30 03:09:57"],
  ["XAUUSD", "buy", 4869.23, 4794.54, -7469, "2026-01-30 20:12:22"],
  ["XAUUSD", "buy", 4829.77, 4794.54, -3523, "2026-01-30 20:12:22"],
  ["XAUUSD", "buy", 4809.59, 4846.93, 3734, "2026-01-30 20:51:06"],
  ["XAUUSD", "buy", 4853.9, 4864.27, 1037, "2026-01-30 20:58:13"],
  ["XAUUSD", "buy", 4905.56, 4933, 2744, "2026-01-30 21:45:35"],
];

function resolveConn() {
  const env = fs.readFileSync(".env.vercel.production", "utf8");
  const pick = (name) => {
    const m = env.match(new RegExp("^" + name + "=(.*)$", "m"));
    if (!m) return "";
    return m[1].trim().replace(/^"|"$/g, "");
  };
  for (const name of ["POSTGRES_URL_NON_POOLING", "POSTGRES_URL", "SUPABASE_DB_URL"]) {
    const v = pick(name);
    if (v && !/[@/]base([.:/]|$)/i.test(v)) return v;
  }
  return null;
}

(async () => {
  const conn = resolveConn();
  if (!conn) {
    console.error("Defina POSTGRES_*.");
    process.exit(1);
  }
  const trades = raw
    .map(([symbol, side, entry, exit, pips, at]) => ({
      asset: pair(symbol),
      direction: side === "buy" ? "Compra" : "Venda",
      entry,
      exit,
      pips,
      at,
    }))
    .sort((a, b) => a.at.localeCompare(b.at) || a.asset.localeCompare(b.asset));

  const client = new pg.Client({
    connectionString: conn.replace(/([?&])sslmode=[^&]*/g, "").replace(/\?&/, "?").replace(/[?&]$/, ""),
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  await client.query("begin");
  let inserted = 0;
  for (let i = 0; i < trades.length; i++) {
    const t = trades[i];
    const exists = await client.query(
      `select 1 from public.elite_operations
       where report_month = 'Janeiro/2026'
         and asset = $1 and direction = $2 and entry_price = $3 and traded_on = $4::date
         and result_label = $5
       limit 1`,
      [t.asset, t.direction, t.entry, t.at.slice(0, 10), label(t.pips)],
    );
    if (exists.rowCount) continue;
    await client.query(
      `insert into public.elite_operations (
         asset, direction, status, result_pips, result_label, report_month, traded_on, updated_label,
         sort_order, show_public, close_outcome, signal_tier, entry_price
       ) values ($1,$2,'closed',$3,$4,'Janeiro/2026',$5::date,$6,$7,true,'manual','elite',$8)`,
      [
        t.asset,
        t.direction,
        Math.round(t.pips),
        label(t.pips),
        t.at.slice(0, 10),
        t.at.slice(11, 16) + " · saída " + t.exit,
        i + 1,
        t.entry,
      ],
    );
    inserted++;
  }

  const sum = await client.query(
    `select count(*)::int as n,
            coalesce(sum(result_pips),0)::int as pips,
            array_agg(distinct asset) as assets
     from public.elite_operations
     where report_month = 'Janeiro/2026' and show_public`,
  );
  const row = sum.rows[0];
  const pips = row.pips;
  const sign = pips > 0 ? "+" : "";
  await client.query(
    `insert into public.elite_monthly_reports
       (year, month_index, month_label, signals, pips, result_label, status_label, assets)
     values (2026, 0, 'Janeiro', $1, $2, $3, 'Finalizado', $4)
     on conflict (year, month_index) do update set
       signals = excluded.signals,
       pips = excluded.pips,
       result_label = excluded.result_label,
       status_label = excluded.status_label,
       assets = excluded.assets,
       updated_at = now()`,
    [row.n, pips, sign + pips + " pips", row.assets],
  );
  await client.query("commit");
  console.log(JSON.stringify({ inserted, total: row.n, pips, assets: row.assets }));
  await client.end();
})().catch(async (err) => {
  console.error(err.message);
  process.exit(1);
});
