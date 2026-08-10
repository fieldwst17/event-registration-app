import { connectDB } from "../src/app/lib/mongodb";
import Registration from "../src/app/models/Registration";
import EventSetting from "../src/app/models/EventSetting";

async function clear() {
  console.log("🔌 กำลังเชื่อมต่อ MongoDB...");
  await connectDB();

  const { deletedCount } = await Registration.deleteMany({});
  console.log(`🗑️  ลบข้อมูลผู้ลงทะเบียน: ${deletedCount} รายการ`);

  await EventSetting.updateOne({}, { $set: { totalSeats: 50 } });
  console.log("🔢 รีเซ็ตจำนวนที่นั่งเป็น 50");

  console.log("✅ เคลียร์ข้อมูลเทสเรียบร้อย");
  process.exit(0);
}

clear().catch((err) => {
  console.error("❌ เกิดข้อผิดพลาด:", err);
  process.exit(1);
});
