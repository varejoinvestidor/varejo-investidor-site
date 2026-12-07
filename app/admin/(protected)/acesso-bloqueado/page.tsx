import { AccessBlocked } from "../../../../src/publisher/admin/AccessBlocked";
import { isAdminFunction } from "../../../../src/publisher/admin/access";

export default async function AcessoBloqueadoPage(
  props: {
    searchParams?: Promise<{ area?: string; precisa?: string; funcao?: string; direcao?: string }>;
  }
) {
  const searchParams = await props.searchParams;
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
