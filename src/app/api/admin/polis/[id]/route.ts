import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, isActive } = await req.json();

    const existing = await prisma.poli.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Poli tidak ditemukan." }, { status: 404 });
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (isActive !== undefined) data.isActive = isActive;

    const poli = await prisma.poli.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, message: "Poli berhasil diperbarui.", poli });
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
    await prisma.poli.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: "Poli berhasil dihapus." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
