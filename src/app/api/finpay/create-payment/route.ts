import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateMockFinpayPayment } from "@/lib/finpay";

export async function POST(req: NextRequest) {
  try {
    const { billId, paymentMethod } = await req.json();

    if (!billId || !paymentMethod) {
      return NextResponse.json(
        { error: "billId and paymentMethod are required" },
        { status: 400 }
      );
    }

    // Find the bill
    const bill = await prisma.bill.findUnique({
      where: { id: billId },
      include: { patient: true },
    });

    if (!bill) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 });
    }

    if (bill.status === "PAID") {
      return NextResponse.json(
        { error: "Bill has already been paid" },
        { status: 400 }
      );
    }

    // Generate mock Finpay payment details
    const paymentDetails = generateMockFinpayPayment(
      billId,
      bill.remainingAmount,
      paymentMethod
    );

    // Save transaction in database
    const payment = await prisma.payment.create({
      data: {
        billId,
        transactionId: paymentDetails.transactionId,
        paymentMethod,
        finpayReference: paymentDetails.finpayReference,
        amount: paymentDetails.amount,
        status: "PENDING",
      },
    });

    // Create payment log
    await prisma.paymentLog.create({
      data: {
        paymentId: payment.id,
        requestPayload: JSON.stringify({ billId, paymentMethod, amount: bill.remainingAmount }),
        responsePayload: JSON.stringify(paymentDetails),
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      ...paymentDetails,
    });
  } catch (error: any) {
    console.error("Error creating payment:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
