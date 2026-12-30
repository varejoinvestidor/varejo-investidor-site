import { EliteAdminSubnav } from "../../../../../src/elite/admin/EliteAdminSubnav";
import { EliteDailyReport } from "../../../../../src/elite/admin/EliteDailyReport";
import { fetchStaffEliteData } from "../../../../../src/elite/queries";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";

export const dynamic = "force-dynamic";

export default async function AdminEliteDailyReportPage() {
  await requirePublisherManagerPage();
  const data = await fetchStaffEliteData();
  const today = new Intl.DateTimeFormat("sv-SE", {timeZone:"America/Sao_Paulo", year:"numeric", month:"2-digit", day:"2-digit"}).format(new Date());
  const admin = data.operations.flatMap(row => row.signal_number != null && row.signal_tier !== "free"
    ? [{number:row.signal_number, asset:row.asset, direction:row.direction, entry:row.entry_price, status:row.status, pips:row.result_pips}]
    : []);
  return (
    <div className="space-y-6">
      <EliteAdminSubnav />
      <h2 className="font-serif text-3xl text-paper">Conciliação diária do Elite</h2>
      <EliteDailyReport admin={admin} today={today} unavailable={Boolean(data.error)} />
    </div>
  );
}
