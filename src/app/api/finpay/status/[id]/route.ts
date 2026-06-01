import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Payment ID is required" }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        bill: {
          include: {
            patient: true,
            items: true,
          },
        },
      },
    });

    if (!payment) {
      // Also try searching by transactionId
      const paymentByTx = await prisma.payment.findUnique({
        where: { transactionId: id },
        include: {
          bill: {
            include: {
              patient: true,
              items: true,
            },
          },
        },
      });

      if (!paymentByTx) {
        return NextResponse.json({ error: "Payment not found" }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        status: paymentByTx.status,
        payment: paymentByTx,
      });
    }

    return NextResponse.json({
      success: true,
      status: payment.status,
      payment,
    });
  } catch (error: any) {
    console.error("Error getting payment status:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
