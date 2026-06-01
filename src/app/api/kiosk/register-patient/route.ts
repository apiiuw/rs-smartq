import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { name, nik, phone, address, insuranceType, hospitalId } = await req.json();

    if (!name || !nik || !insuranceType || !hospitalId) {
      return NextResponse.json(
        { error: "Nama Lengkap, NIK, Jenis Penjamin, dan Rumah Sakit wajib diisi." },
        { status: 400 }
      );
    }

    if (nik.length !== 16 || !/^\d+$/.test(nik)) {
      return NextResponse.json(
        { error: "NIK harus terdiri dari 16 digit angka." },
        { status: 400 }
      );
    }

    // Check if NIK already exists
    const existingPatient = await prisma.patient.findUnique({
      where: { nik },
    });

    if (existingPatient) {
      const isSameHospital = existingPatient.hospitalId === hospitalId;
      const msg = isSameHospital 
        ? `Pasien dengan NIK ini sudah terdaftar dengan No. RM: ${existingPatient.medicalRecordNumber}. Silakan gunakan pencarian NIK pada layar utama.`
        : `Pasien dengan NIK ini sudah terdaftar di Rumah Sakit lain.`;
      return NextResponse.json(
        { error: msg },
        { status: 400 }
      );
    }

    // Generate unique medical record number (No. RM) format: XX-XX-XX
    let medicalRecordNumber = "";
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 100) {
      attempts++;
      const rand1 = Math.floor(10 + Math.random() * 90);
      const rand2 = Math.floor(10 + Math.random() * 90);
      const rand3 = Math.floor(10 + Math.random() * 90);
      const potentialRM = `${rand1}-${rand2}-${rand3}`;

      const checkRM = await prisma.patient.findUnique({
        where: { medicalRecordNumber: potentialRM },
      });

      if (!checkRM) {
        medicalRecordNumber = potentialRM;
        isUnique = true;
      }
    }

    if (!isUnique) {
      return NextResponse.json(
        { error: "Gagal membuat Nomor RM unik. Coba lagi." },
        { status: 500 }
      );
    }

    // Create patient
    const patient = await prisma.patient.create({
      data: {
        name,
        medicalRecordNumber,
        nik,
        phone: phone || "",
        address: address || "",
        insuranceType,
        hospitalId: hospitalId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Pendaftaran pasien baru berhasil.",
      patient,
    });
  } catch (error: any) {
    console.error("Error registering patient:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

