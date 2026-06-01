import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hospitalId = searchParams.get("hospitalId") || req.headers.get("x-hospital-id") || null;

    // 1. Kiosks (Kiosks are global, or we can list them all)
    const kiosks = await prisma.kiosk.findMany({
      orderBy: { createdAt: "desc" },
    });

    // 2. Payments (Joined with Bill and Patient) - filter by patient's hospitalId
    const payments = await prisma.payment.findMany({
      where: hospitalId ? {
        bill: {
          patient: {
            hospitalId: hospitalId,
          },
        },
      } : {},
      include: {
        bill: {
          include: {
            patient: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 3. Patients (Joined with Bills) - filter by hospitalId
    const patients = await prisma.patient.findMany({
      where: hospitalId ? { hospitalId } : {},
      include: {
        bills: {
          include: {
            items: true,
            payments: true,
          },
        },
        hospital: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // 4. Calculate Stats
    const totalRevenue = payments
      .filter((p) => p.status === "PAID")
      .reduce((sum, p) => sum + p.amount, 0);

    const totalTransactions = payments.length;
    const pendingPaymentsCount = payments.filter((p) => p.status === "PENDING").length;
    const failedPaymentsCount = payments.filter((p) => p.status === "FAILED").length;
    const activeKiosksCount = kiosks.filter((k) => k.status === "ONLINE").length;

    // Get daily transaction series for simple chart telemetry (mock aggregated dates)
    const dailySeries = payments
      .filter((p) => p.status === "PAID")
      .reduce((acc: any, p) => {
        const dateStr = p.createdAt.toISOString().split("T")[0];
        if (!acc[dateStr]) acc[dateStr] = 0;
        acc[dateStr] += p.amount;
        return acc;
      }, {});

    const chartData = Object.keys(dailySeries).map((date) => ({
      date,
      revenue: dailySeries[date],
    }));

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        totalTransactions,
        pendingPaymentsCount,
        failedPaymentsCount,
        activeKiosksCount,
      },
      kiosks,
      payments,
      patients,
      chartData,
    });
  } catch (error: any) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

