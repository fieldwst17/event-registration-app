import { NextRequest } from "next/server";

import { connectDB } from "@/app/lib/mongodb";
import EventSetting from "@/app/models/EventSetting";
import Registration from "@/app/models/Registration";
import type { RegistrationItem } from "@/app/types/registration";

const SORTABLE_FIELDS = new Set([
  "firstName",
  "lastName",
  "phone",
  "seatNo",
  "createdAt",
]);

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

async function getStats() {
  const [setting, totalRegistered] = await Promise.all([
    EventSetting.findOne().lean(),
    Registration.countDocuments(),
  ]);

  const totalSeats = setting?.totalSeats ?? 50;

  return {
    totalSeats,
    totalRegistered,
    remainingSeats: Math.max(totalSeats - totalRegistered, 0),
  };
}

export async function GET(request: NextRequest) {
  await connectDB();

  const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";
  const sortByParam = request.nextUrl.searchParams.get("sortBy") ?? "createdAt";
  const sortDirParam = request.nextUrl.searchParams.get("sortDir") ?? "desc";

  const sortBy = SORTABLE_FIELDS.has(sortByParam) ? sortByParam : "createdAt";
  const sortDirection = sortDirParam === "asc" ? 1 : -1;

  const filter =
    search.length > 0
      ? {
          $or: [
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { seatNo: { $regex: search, $options: "i" } },
          ],
        }
      : {};

  const [registrations, stats] = await Promise.all([
    Registration.find(filter)
      .sort({ [sortBy]: sortDirection })
      .lean(),
    getStats(),
  ]);

  return Response.json({
    data: registrations.map(toRegistrationItem),
    stats,
  });
}

export async function POST(request: Request) {
  await connectDB();

  const body = await request.json();

  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const phone = String(body.phone ?? "").trim();

  if (!firstName || !lastName || !phone) {
    return Response.json(
      { error: "กรุณากรอกชื่อ นามสกุล และเบอร์โทรให้ครบ" },
      { status: 400 },
    );
  }

  const stats = await getStats();
  if (stats.remainingSeats <= 0) {
    return Response.json(
      { error: "ที่นั่งเต็มแล้ว ไม่สามารถลงทะเบียนเพิ่มได้" },
      { status: 409 },
    );
  }

  try {
    const created = await Registration.create({
      firstName,
      lastName,
      phone,
    });

    const updatedStats = {
      totalSeats: stats.totalSeats,
      totalRegistered: stats.totalRegistered + 1,
      remainingSeats: Math.max(stats.remainingSeats - 1, 0),
    };

    return Response.json(
      {
        item: toRegistrationItem(created.toObject()),
        stats: updatedStats,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    const maybeError = error as {
      code?: number;
      keyPattern?: Record<string, number>;
    };

    if (maybeError.code === 11000) {
      const duplicatedField = Object.keys(maybeError.keyPattern ?? {})[0];

      if (duplicatedField === "seatNo") {
        return Response.json(
          { error: "ที่นั่งนี้ถูกใช้งานแล้ว กรุณาเปลี่ยนหมายเลขที่นั่ง" },
          { status: 409 },
        );
      }

      return Response.json(
        { error: "เบอร์โทรนี้ถูกใช้ลงทะเบียนแล้ว" },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "เกิดข้อผิดพลาดในการลงทะเบียน" },
      { status: 500 },
    );
  }
}
