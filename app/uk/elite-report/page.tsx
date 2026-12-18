import { ElitePublicReportShell, eliteShellMetadata } from "../../../src/elite/ElitePublicReportShell";

export const metadata = eliteShellMetadata("uk");

export default function Page() {
  return <ElitePublicReportShell locale="uk" />;
}
