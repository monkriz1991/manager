import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Schedule from "@/models/Schedule";

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  const schedule = await Schedule.create(body);

  return NextResponse.json(schedule);
}

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const specialist = searchParams.get("specialist");

  const filter: any = {};

  if (specialist) {
    filter.specialist = specialist;
  }

  const schedules = await Schedule.find(filter);

  return NextResponse.json(schedules);
}
