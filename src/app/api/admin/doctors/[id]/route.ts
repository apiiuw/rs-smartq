import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, poliId, isActive } = await req.json();

    const existing = await prisma.doctor.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Dokter tidak ditemukan." }, { status: 404 });
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (poliId !== undefined) data.poliId = poliId;
    if (isActive !== undefined) data.isActive = isActive;

    const doctor = await prisma.doctor.update({
      where: { id },
      data,
      include: { poli: true },
    });

    return NextResponse.json({ success: true, message: "Dokter berhasil diperbarui.", doctor });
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
    await prisma.doctor.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: "Dokter berhasil dihapus." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
