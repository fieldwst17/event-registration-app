"use client";

import { EventRegistrationDashboard } from "@/app/components/event-registration-dashboard";
import { RegistrationProvider } from "@/app/context/registration-context";
import type {
  RegistrationItem,
  RegistrationStats,
} from "@/app/types/registration";

type RegistrationRootProps = {
  initialRegistrations: RegistrationItem[];
  initialStats: RegistrationStats;
};

export function RegistrationRoot({
  initialRegistrations,
  initialStats,
}: RegistrationRootProps) {
  return (
    <RegistrationProvider
      initialRegistrations={initialRegistrations}
      initialStats={initialStats}
    >
      <EventRegistrationDashboard />
    </RegistrationProvider>
  );
}
