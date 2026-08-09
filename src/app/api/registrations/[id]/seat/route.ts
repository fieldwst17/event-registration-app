import mongoose from "mongoose";

import { connectDB } from "@/app/lib/mongodb";
import Registration from "@/app/models/Registration";
import type { RegistrationItem } from "@/app/types/registration";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await connectDB();

  const { id } = await context.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return Response.json(
      { error: "รหัสผู้ลงทะเบียนไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const body = await request.json();
  const rawSeatNo = String(body.seatNo ?? "").trim();
  const seatNo = rawSeatNo ? rawSeatNo.toUpperCase() : "";

  const updateQuery = seatNo
    ? {
        $set: { seatNo },
      }
    : {
        $unset: { seatNo: 1 },
      };

  try {
    const updated = await Registration.findByIdAndUpdate(id, updateQuery, {
      returnDocument: "after",
      runValidators: true,
    }).lean();

    if (!updated) {
      return Response.json(
        { error: "ไม่พบผู้ลงทะเบียนที่ต้องการอัปเดต" },
        { status: 404 },
      );
    }

    return Response.json({ item: toRegistrationItem(updated) });
  } catch (error: unknown) {
    const maybeError = error as { code?: number };

    if (maybeError.code === 11000) {
      // Find who currently holds this seat
      const existing = await Registration.findOne({
        seatNo,
        _id: { $ne: id },
      })
        .select("firstName lastName")
        .lean();

      const holderName = existing
        ? `${existing.firstName} ${existing.lastName}`
        : null;

      return Response.json(
        {
          error: holderName
            ? `หมายเลขที่นั่ง "${seatNo}" ถูกใช้งานโดย ${holderName} อยู่`
            : `หมายเลขที่นั่ง "${seatNo}" ถูกใช้งานแล้ว`,
        },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "ไม่สามารถอัปเดตหมายเลขที่นั่งได้" },
      { status: 500 },
    );
  }
}
