import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status, patientName, poliId } = await req.json();

    const existing = await prisma.queue.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Antrian tidak ditemukan." }, { status: 404 });
    }

    const data: any = {};
    if (status !== undefined) data.status = status;
    if (patientName !== undefined) data.patientName = patientName;
    if (poliId !== undefined) data.poliId = poliId;

    const queue = await prisma.queue.update({
      where: { id },
      data,
      include: { poli: true, doctor: true },
    });

    return NextResponse.json({ success: true, message: "Antrian berhasil diperbarui.", queue });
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
    await prisma.queue.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: "Antrian berhasil dihapus." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
