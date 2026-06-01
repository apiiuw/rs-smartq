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

    const services = await prisma.service.findMany({
      where: filter,
      include: {
        category: { include: { poli: true } },
        hospital: true,
      },
      orderBy: { name: "asc" },
    });

    const categories = await prisma.serviceCategory.findMany({
      where: filter,
      include: { poli: true, hospital: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, services, categories });
  } catch (error: any) {
    console.error("Error fetching services:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, price, categoryId } = body;
    const hospitalId = getHospitalId(req, body);

    if (!name || !price || !categoryId) {
      return NextResponse.json({ error: "Nama pelayanan, harga, dan kategori wajib diisi." }, { status: 400 });
    }
    if (!hospitalId) {
      return NextResponse.json({ error: "Rumah Sakit wajib ditentukan." }, { status: 400 });
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      return NextResponse.json({ error: "Harga tidak valid." }, { status: 400 });
    }

    const category = await prisma.serviceCategory.findUnique({ where: { id: categoryId } });
    if (!category) {
      return NextResponse.json({ error: "Kategori pelayanan tidak ditemukan." }, { status: 404 });
    }

    const service = await prisma.service.create({
      data: { name, price: priceNum, categoryId, hospitalId },
      include: { category: true },
    });

    return NextResponse.json({ success: true, message: "Pelayanan baru berhasil ditambahkan.", service });
  } catch (error: any) {
    console.error("Error creating service:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
