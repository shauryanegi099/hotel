import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Support lookup by bookingId string or internal id
    const booking = await prisma.booking.findFirst({
      where: { OR: [{ id }, { bookingId: id }] },
      include: { guest: true, room: true, payments: true },
    });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    return NextResponse.json(booking);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Handle checkout
    if (body.action === "checkout") {
      const booking = await prisma.booking.findUnique({
        where: { id },
        include: { room: true },
      });
      if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      if (booking.status !== "ACTIVE") {
        return NextResponse.json({ error: "Booking is not active" }, { status: 409 });
      }

      const result = await prisma.$transaction(async (tx) => {
        // Update room to available
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: "AVAILABLE" },
        });

        // Create final payment if amount > 0
        if (body.finalAmount > 0) {
          await tx.payment.create({
            data: {
              bookingId: id,
              amount: body.finalAmount,
              method: body.paymentMethod,
              status: "COMPLETED",
            },
          });
        }

        // Complete the booking
        return tx.booking.update({
          where: { id },
          data: {
            status: "COMPLETED",
            actualCheckOut: new Date(),
          },
          include: { guest: true, room: true, payments: true },
        });
      });

      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
