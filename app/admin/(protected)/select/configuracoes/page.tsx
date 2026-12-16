import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";

export default async function SelectFaqSettingsPage() {
  await requireStaffPage();
  return (
    <div className="space-y-3">
      <h2 className="font-serif text-3xl">Configurações do FAQ Select</h2>
      <ul className="text-sm leading-7">
        <li>Patrimônio mínimo brasileiro: R$ 250.000.</li>
        <li>Patrimônio mínimo internacional: US$ 50.000.</li>
        <li>Taxa anual de administração: 0,70%.</li>
        <li>Referência para a performance: 14%. Não é rentabilidade garantida.</li>
        <li>Performance sobre o excedente: 30%.</li>
        <li>CTA principal: canal oficial já usado na página Select.</li>
      </ul>
    </div>
  );
}
