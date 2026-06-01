import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hospitalId = searchParams.get("hospitalId") || req.headers.get("x-hospital-id") || null;

    const filter = hospitalId ? {
      poli: {
        hospitalId: hospitalId
      }
    } : {};

    const queues = await prisma.queue.findMany({
      where: filter,
      include: { poli: true, doctor: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, queues });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { patientName, poliId, medicalRecordNumber, doctorId, queueDate } = await req.json();
    if (!patientName || !poliId) {
      return NextResponse.json({ error: "Nama pasien dan Poli wajib diisi." }, { status: 400 });
    }

    const poli = await prisma.poli.findUnique({
      where: { id: poliId },
    });

    if (!poli) {
      return NextResponse.json({ error: "Poliklinik tidak ditemukan." }, { status: 404 });
    }

    // Determine prefix letter based on the Poli's index in the hospital
    const allPolis = await prisma.poli.findMany({
      where: { hospitalId: poli.hospitalId },
      orderBy: { createdAt: "asc" },
    });
    const index = allPolis.findIndex((p) => p.id === poliId);
    const prefix = index >= 0 ? String.fromCharCode(65 + (index % 26)) : "A";

    // Generate queue number based on the count of queues on the target date or overall
    const dateFilter = queueDate ? { queueDate } : {};
    const count = await prisma.queue.count({
      where: { 
        poliId,
        ...dateFilter,
      },
    });
    const number = `${prefix}-${String(count + 1).padStart(3, "0")}`;

    const queue = await prisma.queue.create({
      data: {
        number,
        patientName,
        medicalRecordNumber: medicalRecordNumber || null,
        poliId,
        doctorId: doctorId || null,
        queueDate: queueDate || null,
        status: "PENDING",
      },
      include: { poli: true, doctor: true },
    });

    return NextResponse.json({ success: true, message: "Antrian berhasil dibuat.", queue });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

