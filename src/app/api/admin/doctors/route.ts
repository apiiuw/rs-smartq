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

    const doctors = await prisma.doctor.findMany({
      where: filter,
      include: { poli: true, hospital: true, schedules: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ success: true, doctors });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, poliId } = body;
    const hospitalId = getHospitalId(req, body);

    if (!name || !poliId) {
      return NextResponse.json({ error: "Nama dokter dan Poli wajib diisi." }, { status: 400 });
    }
    if (!hospitalId) {
      return NextResponse.json({ error: "Rumah Sakit wajib ditentukan." }, { status: 400 });
    }

    const doctor = await prisma.doctor.create({
      data: { name, poliId, hospitalId },
      include: { poli: true },
    });

    return NextResponse.json({ success: true, message: "Dokter baru berhasil ditambahkan.", doctor });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
