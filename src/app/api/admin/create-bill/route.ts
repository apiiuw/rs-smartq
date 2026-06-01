import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { patientId, serviceIds } = await req.json();

    if (!patientId || !serviceIds || !Array.isArray(serviceIds) || serviceIds.length === 0) {
      return NextResponse.json(
        { error: "Patient ID dan minimal satu Layanan wajib diisi." },
        { status: 400 }
      );
    }

    // Verify patient exists
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      return NextResponse.json({ error: "Pasien tidak ditemukan." }, { status: 404 });
    }

    // Fetch service details from DB
    const dbServices = await prisma.service.findMany({
      where: {
        id: { in: serviceIds }
      },
    });

    if (dbServices.length === 0) {
      return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
    }

    // Generate Invoice Number
    const invoiceNumber = "INV/2026/" + Math.floor(100 + Math.random() * 900);
    
    // Sum total price
    const totalAmount = dbServices.reduce((sum, s) => sum + s.price, 0);

    // Create Bill
    const bill = await prisma.bill.create({
      data: {
        patientId,
        invoiceNumber,
        totalAmount: totalAmount,
        remainingAmount: totalAmount,
        status: "PENDING",
        items: {
          create: dbServices.map(s => ({
            serviceName: s.name,
            qty: 1,
            price: s.price,
            subtotal: s.price,
          })),
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Tagihan baru dengan rincian multi-layanan berhasil diterbitkan.",
      bill,
    });
  } catch (error: any) {
    console.error("Error creating bill for patient:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
