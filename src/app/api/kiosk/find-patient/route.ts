import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const value = searchParams.get("value");
    const hospitalId = searchParams.get("hospitalId");

    if (!type || !value || !hospitalId) {
      return NextResponse.json(
        { error: "type, value, dan hospitalId wajib diisi" },
        { status: 400 }
      );
    }

    let patient = null;

    if (type === "RM") {
      // Strip dashes from input so "12-34-56" and "123456" both work
      const rawValue = value.replace(/-/g, "");
      // Try exact match first, then raw digits match
      patient = await prisma.patient.findFirst({
        where: {
          hospitalId,
          OR: [
            { medicalRecordNumber: value },       // exact (e.g. "12-34-56")
            { medicalRecordNumber: rawValue },     // no dashes (e.g. "123456")
          ],
        },
        include: {
          bills: {
            include: { items: true },
            orderBy: { createdAt: "desc" },
          },
        },
      });
    } else if (type === "NIK") {
      patient = await prisma.patient.findFirst({
        where: { nik: value, hospitalId },
        include: {
          bills: {
            include: { items: true },
            orderBy: { createdAt: "desc" },
          },
        },
      });
    } else {
      return NextResponse.json({ error: "Tipe identitas tidak valid" }, { status: 400 });
    }

    if (!patient) {
      return NextResponse.json(
        { success: false, error: "Pasien tidak ditemukan di Rumah Sakit ini. Periksa kembali Nomor RM / NIK Anda." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      patient: {
        id: patient.id,
        name: patient.name,
        medicalRecordNumber: patient.medicalRecordNumber,
        nik: patient.nik,
        phone: patient.phone,
        address: patient.address,
        insuranceType: patient.insuranceType,
      },
      bills: patient.bills || [],
    });
  } catch (error: any) {
    console.error("Error finding patient:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
