import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { kioskId } = await req.json();

    if (!kioskId) {
      return NextResponse.json({ error: "Kiosk ID is required" }, { status: 400 });
    }

    // Find the kiosk
    const kiosk = await prisma.kiosk.findUnique({
      where: { id: kioskId },
    });

    if (!kiosk) {
      return NextResponse.json({ error: "Kiosk not found" }, { status: 404 });
    }

    // Update kiosk status to trigger restart simulation
    const updatedKiosk = await prisma.kiosk.update({
      where: { id: kioskId },
      data: {
        status: "ONLINE",
        lastOnline: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Kiosk ${kiosk.deviceName} restarted successfully.`,
      kiosk: updatedKiosk,
    });
  } catch (error: any) {
    console.error("Kiosk restart error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
