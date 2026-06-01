import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, price, categoryId, isActive } = body;

    // Check if service exists
    const existingService = await prisma.service.findUnique({
      where: { id },
    });

    if (!existingService) {
      return NextResponse.json(
        { error: "Pelayanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (price !== undefined) {
      const priceNum = parseFloat(price);
      if (!isNaN(priceNum) && priceNum >= 0) {
        data.price = priceNum;
      }
    }
    if (categoryId !== undefined) {
      // Verify category
      const category = await prisma.serviceCategory.findUnique({
        where: { id: categoryId },
      });
      if (category) {
        data.categoryId = categoryId;
      }
    }
    if (isActive !== undefined) data.isActive = isActive;

    const service = await prisma.service.update({
      where: { id },
      data,
      include: {
        category: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Pelayanan berhasil diperbarui.",
      service,
    });
  } catch (error: any) {
    console.error("Error updating service:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
