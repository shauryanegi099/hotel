import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";

    if (!q || q.length < 2) {
      return NextResponse.json({ guests: [], bookings: [], rooms: [] });
    }

    const [guests, bookings, rooms] = await Promise.all([
      prisma.guest.findMany({
        where: {
          OR: [
            { fullName: { contains: q } },
            { phone: { contains: q } },
            { idNumber: { contains: q } },
          ],
        },
        take: 5,
      }),
      prisma.booking.findMany({
        where: {
          OR: [
            { bookingId: { contains: q } },
            { guest: { fullName: { contains: q } } },
            { guest: { phone: { contains: q } } },
            { room: { number: { contains: q } } },
          ],
        },
        include: { guest: true, room: true },
        take: 5,
      }),
      prisma.room.findMany({
        where: { number: { contains: q } },
        take: 5,
      }),
    ]);

    return NextResponse.json({ guests, bookings, rooms });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
