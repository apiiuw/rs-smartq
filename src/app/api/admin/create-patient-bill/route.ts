import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      medicalRecordNumber,
      nik,
      phone,
      address,
      insuranceType,
      serviceId,
      hospitalId,
    } = body;

    if (!name || !medicalRecordNumber || !nik) {
      return NextResponse.json(
        { error: "Field nama, NIK, dan No RM wajib diisi" },
        { status: 400 }
      );
    }
    if (!hospitalId) {
      return NextResponse.json(
        { error: "Rumah Sakit wajib ditentukan." },
        { status: 400 }
      );
    }

    // Verify service exists if provided
    let service = null;
    let parsedAmount = 0;
    if (serviceId) {
      service = await prisma.service.findUnique({
        where: { id: serviceId },
      });

      if (!service) {
        return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
      }
      parsedAmount = service.price;
    }

    // Generate Invoice Number
    const invoiceNumber = "INV/2026/" + Math.floor(100 + Math.random() * 900);

    // Create Patient & Bill in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create Patient
      const patient = await tx.patient.create({
        data: {
          name,
          medicalRecordNumber,
          nik,
          phone: phone || "08120000000",
          address: address || "Jakarta",
          insuranceType: insuranceType || "Pribadi (Bayar Mandiri)",
          hospitalId: hospitalId,
        },
      });

      // Create Bill if service was selected
      let bill = null;
      if (serviceId && service) {
        bill = await tx.bill.create({
          data: {
            patientId: patient.id,
            invoiceNumber,
            totalAmount: parsedAmount,
            remainingAmount: parsedAmount,
            status: "PENDING",
            items: {
              create: [
                {
                  serviceName: service.name,
                  qty: 1,
                  price: parsedAmount,
                  subtotal: parsedAmount,
                },
              ],
            },
          },
        });
      }

      return { patient, bill };
    });

    return NextResponse.json({
      success: true,
      message: "Pasien baru berhasil didaftarkan",
      ...result,
    });
  } catch (error: any) {
    console.error("Create patient/bill error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

