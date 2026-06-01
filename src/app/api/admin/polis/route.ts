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

    const polis = await prisma.poli.findMany({
      where: filter,
      include: { hospital: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ success: true, polis });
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
      return NextResponse.json({ error: "Nama Poli wajib diisi." }, { status: 400 });
    }
    if (!hospitalId) {
      return NextResponse.json({ error: "Rumah Sakit wajib ditentukan." }, { status: 400 });
    }

    const existing = await prisma.poli.findFirst({ where: { name, hospitalId } });
    if (existing) {
      return NextResponse.json({ error: "Poli dengan nama ini sudah ada." }, { status: 400 });
    }

    const poli = await prisma.poli.create({
      data: { name, hospitalId },
    });

    return NextResponse.json({ success: true, message: "Poli baru berhasil ditambahkan.", poli });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
