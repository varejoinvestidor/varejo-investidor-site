import { AccessBlocked } from "../../../../src/publisher/admin/AccessBlocked";
import { isAdminFunction } from "../../../../src/publisher/admin/access";

export default function AcessoBloqueadoPage({
  searchParams,
}: {
  searchParams?: { area?: string; precisa?: string; funcao?: string; direcao?: string };
}) {
  const view = isAdminFunction(searchParams?.funcao) ? searchParams.funcao : "afiliado";
  const required = isAdminFunction(searchParams?.precisa) ? searchParams.precisa : "equipe";
  return (
    <AccessBlocked
      area={searchParams?.area || "Área restrita"}
      view={view}
      required={required}
      directionOnly={searchParams?.direcao === "1"}
    />
  );
}
