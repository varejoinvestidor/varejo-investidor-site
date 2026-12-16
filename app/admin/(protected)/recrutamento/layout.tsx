import { requireCareersAccess } from "../../../../src/careers/guard";

export default async function CareersAdminLayout({ children }: { children: React.ReactNode }) {
  await requireCareersAccess();
  return children;
}
