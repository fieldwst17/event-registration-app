import { RegistrationRoot } from "@/app/components/registration-root";
import { getDashboardData } from "@/app/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getDashboardData();

  return (
    <RegistrationRoot
      initialRegistrations={data.registrations}
      initialStats={data.stats}
    />
  );
}
