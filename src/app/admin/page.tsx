import { AdminBackofficeRoot } from "@/app/components/admin-backoffice-root";
import { getDashboardData } from "@/app/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const data = await getDashboardData();
  const referenceDateIso = new Date().toISOString();

  return (
    <AdminBackofficeRoot
      initialRegistrations={data.registrations}
      initialStats={data.stats}
      referenceDateIso={referenceDateIso}
    />
  );
}
