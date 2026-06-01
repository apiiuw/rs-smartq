import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { doctorId, day, timeRange, isActive } = await req.json();

    const existing = await prisma.doctorSchedule.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Jadwal tidak ditemukan." }, { status: 404 });
    }

    const data: any = {};
    if (doctorId !== undefined) data.doctorId = doctorId;
    if (day !== undefined) data.day = day;
    if (timeRange !== undefined) data.timeRange = timeRange;
    if (isActive !== undefined) data.isActive = isActive;

    const schedule = await prisma.doctorSchedule.update({
      where: { id },
      data,
      include: { doctor: { include: { poli: true } } },
    });

    return NextResponse.json({ success: true, message: "Jadwal berhasil diperbarui.", schedule });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.doctorSchedule.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: "Jadwal berhasil dihapus." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
