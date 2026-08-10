import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const fromDate = from ? new Date(from) : new Date(new Date().setDate(1)); // first day of month
    const toDate = to ? new Date(to + "T23:59:59") : new Date();

    const [bookings, rooms, checkIns, checkOuts] = await Promise.all([
      prisma.booking.findMany({
        where: { checkInDate: { gte: fromDate, lte: toDate } },
        include: { guest: true, room: true, payments: true },
      }),
      prisma.room.findMany(),
      prisma.booking.count({
        where: { checkInDate: { gte: fromDate, lte: toDate } },
      }),
      prisma.booking.count({
        where: {
          actualCheckOut: { gte: fromDate, lte: toDate },
          status: "COMPLETED",
        },
      }),
    ]);

    const totalRevenue = bookings.reduce((sum, b) => {
      const paid = b.payments.reduce((s, p) => s + p.amount, 0);
      return sum + paid;
    }, 0);

    const occupiedRooms = rooms.filter((r) => r.status === "OCCUPIED").length;
    const totalRooms = rooms.length;
    const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

    // Room usage stats
    const roomUsage = rooms.map((room) => {
      const roomBookings = bookings.filter((b) => b.roomId === room.id);
      const revenue = roomBookings.reduce((sum, b) => {
        return sum + b.payments.reduce((s, p) => s + p.amount, 0);
      }, 0);
      return {
        roomNumber: room.number,
        type: room.type,
        bookingsCount: roomBookings.length,
        revenue,
      };
    });

    // Payment method summary
    const paymentSummary: Record<string, number> = {};
    bookings.forEach((b) => {
      b.payments.forEach((p) => {
        paymentSummary[p.method] = (paymentSummary[p.method] || 0) + p.amount;
      });
    });

    return NextResponse.json({
      period: { from: fromDate, to: toDate },
      totalGuests: bookings.length,
      totalCheckIns: checkIns,
      totalCheckOuts: checkOuts,
      totalRevenue,
      occupancyRate: Math.round(occupancyRate),
      totalRooms,
      occupiedRooms,
      roomUsage,
      paymentSummary,
      bookings,
    });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
