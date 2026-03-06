import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Availability from "@/models/Availability";
import Specialist from "@/models/Specialist";

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const serviceId = searchParams.get("serviceId");
  const date = searchParams.get("date");

  if (!serviceId || !date) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  // 1️⃣ Найти специалистов по услуге
  const specialists = await Specialist.find({
    services: serviceId,
  });

  const specialistIds = specialists.map((s) => s._id);

  // 2️⃣ Найти их расписание на дату
  const availabilities = await Availability.find({
    specialistId: { $in: specialistIds },
    date: new Date(date),
  }).populate("specialistId");

  // 3️⃣ Вернуть только свободные слоты
  const result = availabilities.map((a) => ({
    specialist: a.specialistId,
    freeSlots: a.slots.filter((slot: any) => !slot.isBooked),
  }));

  return NextResponse.json(result);
}
