import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const [rooms, activeBookings, todayCheckIns, todayCheckOuts, todayPayments] =
      await Promise.all([
        prisma.room.findMany(),
        prisma.booking.count({ where: { status: "ACTIVE" } }),
        prisma.booking.count({
          where: { checkInDate: { gte: startOfDay, lte: endOfDay }, status: "ACTIVE" },
        }),
        prisma.booking.count({
          where: {
            actualCheckOut: { gte: startOfDay, lte: endOfDay },
            status: "COMPLETED",
          },
        }),
        prisma.payment.aggregate({
          where: { paymentDate: { gte: startOfDay, lte: endOfDay }, status: "COMPLETED" },
          _sum: { amount: true },
        }),
      ]);

    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter((r) => r.status === "OCCUPIED").length;
    const availableRooms = rooms.filter((r) => r.status === "AVAILABLE").length;
    const maintenanceRooms = rooms.filter((r) => r.status === "MAINTENANCE").length;

    return NextResponse.json({
      totalRooms,
      occupiedRooms,
      availableRooms,
      maintenanceRooms,
      activeGuests: activeBookings,
      todayCheckIns,
      todayCheckOuts,
      todayRevenue: todayPayments._sum.amount || 0,
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}
