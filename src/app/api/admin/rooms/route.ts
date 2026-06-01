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

    const rooms = await prisma.room.findMany({
      where: filter,
      include: { roomClass: true, hospital: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ success: true, rooms });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, classId, price } = body;
    const hospitalId = getHospitalId(req, body);

    if (!name || !classId || price === undefined) {
      return NextResponse.json({ error: "Nama, Kelas, dan Tarif Kamar wajib diisi." }, { status: 400 });
    }
    if (!hospitalId) {
      return NextResponse.json({ error: "Rumah Sakit wajib ditentukan." }, { status: 400 });
    }

    const existing = await prisma.room.findFirst({ where: { name, hospitalId } });
    if (existing) {
      return NextResponse.json({ error: "Kamar dengan nama ini sudah terdaftar." }, { status: 400 });
    }

    const room = await prisma.room.create({
      data: { name, classId, price: parseFloat(price), hospitalId },
      include: { roomClass: true },
    });

    return NextResponse.json({ success: true, message: "Kamar baru berhasil ditambahkan.", room });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
