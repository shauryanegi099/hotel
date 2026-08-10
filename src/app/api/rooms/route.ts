import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roomSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const availableOnly = searchParams.get("available") === "true";

    const where: Record<string, unknown> = {};
    if (availableOnly) {
      where.status = "AVAILABLE";
    } else if (status && status !== "ALL") {
      where.status = status;
    }
    if (search) {
      where.number = { contains: search };
    }

    const rooms = await prisma.room.findMany({
      where,
      include: {
        bookings: {
          where: { status: "CHECKED_IN" },
          include: { guest: true },
        }
      },
      orderBy: [{ floor: "asc" }, { number: "asc" }],
    });

    return NextResponse.json(rooms);
  } catch (error) {
    console.error("GET /api/rooms error:", error);
    return NextResponse.json({ error: "Failed to fetch rooms" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = roomSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const room = await prisma.room.create({ data: parsed.data });
    return NextResponse.json(room, { status: 201 });
  } catch (error: unknown) {
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "Room number already exists" }, { status: 409 });
    }
    console.error("POST /api/rooms error:", error);
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 });
  }
}
