import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hospitalId = searchParams.get("hospitalId") || req.headers.get("x-hospital-id") || null;

    const filter = hospitalId ? {
      doctor: {
        hospitalId: hospitalId
      }
    } : {};

    const schedules = await prisma.doctorSchedule.findMany({
      where: filter,
      include: { doctor: { include: { poli: true } } },
      orderBy: [{ day: "asc" }, { timeRange: "asc" }],
    });
    return NextResponse.json({ success: true, schedules });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { doctorId, day, timeRange } = await req.json();
    if (!doctorId || !day || !timeRange) {
      return NextResponse.json({ error: "Dokter, hari, dan jam praktek wajib diisi." }, { status: 400 });
    }

    const schedule = await prisma.doctorSchedule.create({
      data: { doctorId, day, timeRange },
      include: { doctor: { include: { poli: true } } },
    });

    return NextResponse.json({ success: true, message: "Jadwal dokter baru berhasil ditambahkan.", schedule });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

