import { connectDB } from "@/app/lib/mongodb";
import EventSetting from "@/app/models/EventSetting";
import Registration from "@/app/models/Registration";
import type {
  RegistrationItem,
  RegistrationStats,
} from "@/app/types/registration";

function toRegistrationItem(reg: {
  _id: { toString: () => string };
  firstName: string;
  lastName: string;
  phone: string;
  seatNo?: string | null;
  createdAt: Date;
}): RegistrationItem {
  return {
    id: reg._id.toString(),
    firstName: reg.firstName,
    lastName: reg.lastName,
    phone: reg.phone,
    seatNo: reg.seatNo ?? null,
    createdAt: reg.createdAt.toISOString(),
  };
}

export async function getDashboardData(): Promise<{
  registrations: RegistrationItem[];
  stats: RegistrationStats;
}> {
  await connectDB();

  const [setting, totalRegistered, registrations] = await Promise.all([
    EventSetting.findOne().lean(),
    Registration.countDocuments(),
    Registration.find().sort({ createdAt: -1 }).lean(),
  ]);

  const totalSeats = setting?.totalSeats ?? 50;
  const stats: RegistrationStats = {
    totalSeats,
    totalRegistered,
    remainingSeats: Math.max(totalSeats - totalRegistered, 0),
  };

  return {
    registrations: registrations.map(toRegistrationItem),
    stats,
  };
}
