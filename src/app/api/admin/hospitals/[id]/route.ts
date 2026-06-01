import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, address, phone, email, logo, isActive } = await req.json();

    const existing = await prisma.hospital.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Rumah sakit tidak ditemukan." },
        { status: 404 }
      );
    }

    if (logo === "") {
      return NextResponse.json(
        { error: "Logo wajib diisi." },
        { status: 400 }
      );
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (address !== undefined) data.address = address;
    if (phone !== undefined) data.phone = phone;
    if (email !== undefined) data.email = email;
    if (logo !== undefined) data.logo = logo;
    if (isActive !== undefined) data.isActive = isActive;

    const hospital = await prisma.hospital.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Rumah sakit berhasil diperbarui.",
      hospital,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check if any users belong to this hospital
    const connectedUsers = await prisma.user.count({
      where: { hospitalId: id },
    });
    
    if (connectedUsers > 0) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus rumah sakit ini karena ada user yang terhubung dengannya." },
        { status: 400 }
      );
    }

    await prisma.hospital.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Rumah sakit berhasil dihapus.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
