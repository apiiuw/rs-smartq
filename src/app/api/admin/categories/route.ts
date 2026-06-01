import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function getHospitalId(req: NextRequest, body: any): string | null {
  const { searchParams } = new URL(req.url);
  return body?.hospitalId || searchParams.get("hospitalId") || req.headers.get("x-hospital-id") || null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, poliId } = body;
    const hospitalId = getHospitalId(req, body);

    if (!name || !poliId) {
      return NextResponse.json({ error: "Nama kategori dan Poli Klinik wajib diisi." }, { status: 400 });
    }
    if (!hospitalId) {
      return NextResponse.json({ error: "Rumah Sakit wajib ditentukan." }, { status: 400 });
    }

    const existing = await prisma.serviceCategory.findFirst({
      where: { name, poliId, hospitalId },
    });

    if (existing) {
      return NextResponse.json({ error: "Kategori pelayanan dengan nama ini sudah ada di Poli Klinik yang dipilih." }, { status: 400 });
    }

    const category = await prisma.serviceCategory.create({
      data: { name, poliId, hospitalId },
    });

    return NextResponse.json({ success: true, message: "Kategori pelayanan baru berhasil ditambahkan.", category });
  } catch (error: any) {
    console.error("Error creating category:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
