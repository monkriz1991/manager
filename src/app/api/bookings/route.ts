import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import Schedule from "@/models/Schedule";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const {
      businessId,
      serviceId,
      specialistId,
      date,
      time,
      customerName,
      customerPhone,
    } = body;

    // 1️⃣ Найти расписание специалиста на дату
    const schedule = await Schedule.findOne({
      specialistId,
      date: new Date(date),
    });

    if (!schedule) {
      return NextResponse.json(
        { error: "No schedule for this date" },
        { status: 400 },
      );
    }

    // 2️⃣ Найти слот
    const slot = schedule.slots.find((s: any) => s.time === time);

    if (!slot) {
      return NextResponse.json(
        { error: "Time slot not found" },
        { status: 400 },
      );
    }

    if (slot.isBooked) {
      return NextResponse.json(
        { error: "Slot already booked" },
        { status: 400 },
      );
    }

    // 3️⃣ Создать booking
    const booking = await Booking.create({
      businessId,
      serviceId,
      specialistId,
      date,
      time,
      customerName,
      customerPhone,
    });

    // 4️⃣ Пометить слот занятым
    slot.isBooked = true;
    await schedule.save();

    return NextResponse.json(booking);
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);

  const businessId = searchParams.get("businessId");
  const date = searchParams.get("date");
  const status = searchParams.get("status");

  const filter: any = {};

  if (businessId) filter.businessId = businessId;
  if (date) filter.date = new Date(date);
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate("serviceId")
    .populate("specialistId")
    .sort({ date: 1, time: 1 });

  return NextResponse.json(bookings);
}
