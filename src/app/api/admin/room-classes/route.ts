import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function getHospitalId(req: NextRequest, body?: any): string | null {
  const { searchParams } = new URL(req.url);
  return body?.hospitalId || searchParams.get("hospitalId") || req.headers.get("x-hospital-id") || null;
}

export async function GET(req: NextRequest) {
  try {
    const hospitalId = getHospitalId(req);
    const filter = hospitalId ? { hospitalId } : {};

    const classes = await prisma.roomClass.findMany({
      where: filter,
      include: { hospital: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ success: true, classes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name } = body;
    const hospitalId = getHospitalId(req, body);

    if (!name) {
      return NextResponse.json({ error: "Nama kelas wajib diisi." }, { status: 400 });
    }
    if (!hospitalId) {
      return NextResponse.json({ error: "Rumah Sakit wajib ditentukan." }, { status: 400 });
    }

    const existing = await prisma.roomClass.findFirst({ where: { name, hospitalId } });
    if (existing) {
      return NextResponse.json({ error: "Kelas ruangan dengan nama ini sudah terdaftar." }, { status: 400 });
    }

    const roomClass = await prisma.roomClass.create({
      data: { name, hospitalId },
    });

    return NextResponse.json({ success: true, message: "Kelas ruangan baru berhasil ditambahkan.", roomClass });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
