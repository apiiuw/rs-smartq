import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transactionId, status } = body;

    if (!transactionId || !status) {
      return NextResponse.json(
        { error: "transactionId and status are required" },
        { status: 400 }
      );
    }

    // Find the payment
    const payment = await prisma.payment.findUnique({
      where: { transactionId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment transaction not found" }, { status: 404 });
    }

    if (payment.status === "PAID" && status === "PAID") {
      return NextResponse.json({ success: true, message: "Payment already processed" });
    }

    // Update payment
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status,
        paidAt: status === "PAID" ? new Date() : null,
      },
    });

    // If paid, update the corresponding bill
    if (status === "PAID") {
      await prisma.bill.update({
        where: { id: payment.billId },
        data: {
          remainingAmount: 0,
          status: "PAID",
        },
      });
    } else if (status === "FAILED") {
      await prisma.bill.update({
        where: { id: payment.billId },
        data: {
          status: "FAILED",
        },
      });
    }

    // Create payment log
    await prisma.paymentLog.create({
      data: {
        paymentId: payment.id,
        requestPayload: JSON.stringify(body),
        responsePayload: JSON.stringify({ success: true, updatedPayment }),
        status,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Payment status updated to ${status}`,
    });
  } catch (error: any) {
    console.error("Error in Finpay callback:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
