import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const users = await prisma.user.findMany({
      include: { hospital: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role, hospitalId } = await req.json();
    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Nama, email, password, dan role wajib diisi." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json({ error: "Email ini sudah terdaftar." }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: { name, email, password, role, hospitalId: hospitalId || null },
    });

    return NextResponse.json({ success: true, message: "User baru berhasil ditambahkan.", user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
