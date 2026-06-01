import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, classId, price, isActive } = await req.json();

    const existing = await prisma.room.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Kamar tidak ditemukan." }, { status: 404 });
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (classId !== undefined) data.classId = classId;
    if (price !== undefined) data.price = parseFloat(price);
    if (isActive !== undefined) data.isActive = isActive;

    const room = await prisma.room.update({
      where: { id },
      data,
      include: { roomClass: true },
    });

    return NextResponse.json({ success: true, message: "Kamar berhasil diperbarui.", room });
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
    await prisma.room.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: "Kamar berhasil dihapus." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
