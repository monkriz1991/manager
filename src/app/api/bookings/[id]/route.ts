import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import Schedule from "@/models/Schedule";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  await connectDB();

  const body = await req.json();
  const { status } = body;

  const booking = await Booking.findById(params.id);

  if (!booking) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  booking.status = status;
  await booking.save();

  // если отменяем — освобождаем слот
  if (status === "cancelled") {
    const schedule = await Schedule.findOne({
      specialistId: booking.specialistId,
      date: booking.date,
    });

    if (schedule) {
      const slot = schedule.slots.find((s: any) => s.time === booking.time);

      if (slot) {
        slot.isBooked = false;
        await schedule.save();
      }
    }
  }

  return NextResponse.json(booking);
}
