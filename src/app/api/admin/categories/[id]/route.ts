import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, poliId, isActive } = body;

    // Check if category exists
    const existingCategory = await prisma.serviceCategory.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan." },
        { status: 404 }
      );
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (poliId !== undefined) data.poliId = poliId;
    if (isActive !== undefined) data.isActive = isActive;

    const category = await prisma.serviceCategory.update({
      where: { id },
      data,
    });

    // If category is set to inactive, optionally deactivate its child services
    if (isActive === false) {
      await prisma.service.updateMany({
        where: { categoryId: id },
        data: { isActive: false },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Kategori berhasil diperbarui.",
      category,
    });
  } catch (error: any) {
    console.error("Error updating category:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
