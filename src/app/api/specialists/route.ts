import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Specialist from "@/models/Specialist";

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");

  const specialists = await Specialist.find({ businessId })
    .populate("categories")
    .lean();

  return NextResponse.json(specialists);
}

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();
  const { name, businessId, categories } = body;

  const specialist = await Specialist.create({
    name,
    businessId,
    categories: categories || [],
  });

  return NextResponse.json(specialist);
}

export async function DELETE(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  await Specialist.findByIdAndDelete(id);

  return NextResponse.json({ success: true });
}
