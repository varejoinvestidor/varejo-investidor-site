import { headers } from "next/headers";
import { ProtectedErrorPanel, PublicErrorPanel } from "../src/components/errors/PublicErrorPanel";
import { publicRecoveryPath } from "../src/components/errors/publicRecoveryPath";

export default function NotFound() {
  const request = headers();
  const { isPublic, canRecover, home, language } = publicRecoveryPath(
    request.get("x-varejo-pathname"),
    request.get("x-varejo-locale"),
  );
  if (!isPublic) return <ProtectedErrorPanel kind="missing" language={language} />;
  return <PublicErrorPanel kind="missing" language={language} home={home} redirect={canRecover} />;
}
