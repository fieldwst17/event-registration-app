"use client";

import { AdminBackofficeDashboard } from "@/app/components/admin-backoffice-dashboard";
import { RegistrationProvider } from "@/app/context/registration-context";
import type {
  RegistrationItem,
  RegistrationStats,
} from "@/app/types/registration";

type AdminBackofficeRootProps = {
  initialRegistrations: RegistrationItem[];
  initialStats: RegistrationStats;
  referenceDateIso: string;
};

export function AdminBackofficeRoot({
  initialRegistrations,
  initialStats,
  referenceDateIso,
}: AdminBackofficeRootProps) {
  return (
    <RegistrationProvider
      initialRegistrations={initialRegistrations}
      initialStats={initialStats}
    >
      <AdminBackofficeDashboard referenceDateIso={referenceDateIso} />
    </RegistrationProvider>
  );
}
