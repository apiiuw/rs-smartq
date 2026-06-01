import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const hospitals = await prisma.hospital.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ success: true, hospitals });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, address, phone, email, logo } = await req.json();
    if (!name || !address || !logo) {
      return NextResponse.json(
        { error: "Nama, Alamat, dan Logo wajib diisi." },
        { status: 400 }
      );
    }

    const existing = await prisma.hospital.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Rumah sakit dengan nama ini sudah terdaftar." },
        { status: 400 }
      );
    }

    const hospital = await prisma.hospital.create({
      data: {
        name,
        address,
        phone: phone || "",
        email: email || "",
        logo,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Rumah sakit baru berhasil ditambahkan.",
      hospital,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
