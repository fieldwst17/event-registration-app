import { connectDB } from "@/app/lib/mongodb";
import EventSetting from "@/app/models/EventSetting";
import Registration from "@/app/models/Registration";

async function getStats(totalSeats: number) {
  const totalRegistered = await Registration.countDocuments();

  return {
    totalSeats,
    totalRegistered,
    remainingSeats: Math.max(totalSeats - totalRegistered, 0),
  };
}

export async function GET() {
  await connectDB();

  const setting = await EventSetting.findOne().lean();
  const totalSeats = setting?.totalSeats ?? 50;
  const stats = await getStats(totalSeats);

  return Response.json({ stats });
}

export async function PATCH(request: Request) {
  await connectDB();

  const body = await request.json();
  const totalSeats = Number(body.totalSeats);

  if (!Number.isInteger(totalSeats) || totalSeats < 1) {
    return Response.json(
      { error: "จำนวนที่นั่งต้องเป็นตัวเลขจำนวนเต็มที่มากกว่า 0" },
      { status: 400 },
    );
  }

  const totalRegistered = await Registration.countDocuments();
  if (totalSeats < totalRegistered) {
    return Response.json(
      {
        error: "จำนวนที่นั่งใหม่ต้องไม่น้อยกว่าจำนวนผู้ลงทะเบียนปัจจุบัน",
      },
      { status: 400 },
    );
  }

  await EventSetting.findOneAndUpdate(
    {},
    {
      $set: { totalSeats },
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    },
  );

  const stats = await getStats(totalSeats);

  return Response.json({ stats });
}
