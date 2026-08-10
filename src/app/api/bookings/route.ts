import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validations";
import { generateBookingId } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const fromDate = searchParams.get("from");
    const toDate = searchParams.get("to");
    const roomType = searchParams.get("roomType");

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") where.status = status;
    if (fromDate || toDate) {
      where.checkInDate = {
        ...(fromDate && { gte: new Date(fromDate) }),
        ...(toDate && { lte: new Date(toDate + "T23:59:59") }),
      };
    }
    if (roomType && roomType !== "ALL") {
      where.room = { type: roomType };
    }
    if (search) {
      where.OR = [
        { bookingId: { contains: search, mode: "insensitive" } },
        { guest: { fullName: { contains: search, mode: "insensitive" } } },
        { guest: { phone: { contains: search, mode: "insensitive" } } },
        { room: { number: { contains: search, mode: "insensitive" } } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: { guest: true, room: true, payments: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Check room availability
    const room = await prisma.room.findUnique({ where: { id: data.roomId } });
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }
    if (room.status !== "AVAILABLE") {
      return NextResponse.json({ error: "Room is not available" }, { status: 409 });
    }

    // Defaults for optional fields
    const guestName = data.fullName || null;
    const guestPhone = data.phone || null;
    const today = new Date();
    const checkInDate = data.checkInDate ? new Date(data.checkInDate) : today;
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const expectedCheckOut = data.expectedCheckOut ? new Date(data.expectedCheckOut) : tomorrow;

    // Find or create guest
    let guest = null;
    if (guestPhone) {
      guest = await prisma.guest.findUnique({ where: { phone: guestPhone } });
    }
    if (!guest) {
      guest = await prisma.guest.create({
        data: {
          fullName: guestName,
          fatherName: data.fatherName || null,
          gender: data.gender || null,
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
          nationality: data.nationality || null,
          phone: guestPhone,
          email: data.email || null,
          address: data.address || null,
          city: data.city || null,
          state: data.state || null,
          country: data.country || null,
          zipCode: data.zipCode || null,
          idType: data.idType || null,
          idNumber: data.idNumber || null,
        },
      });
    }

    const bookingId = generateBookingId();
    const totalAmount = data.totalAmount || 0;
    const advancePaid = data.advancePaid || 0;
    const paymentMethod = data.paymentMethod || "CASH";

    const booking = await prisma.$transaction(async (tx) => {
      // Update room status
      await tx.room.update({ where: { id: data.roomId }, data: { status: "OCCUPIED" } });

      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          bookingId,
          guestId: guest.id,
          roomId: data.roomId,
          checkInDate,
          expectedCheckOut,
          adults: data.adults || 1,
          children: data.children || 0,
          totalAmount,
          advancePaid,
          status: "ACTIVE",
          specialNotes: data.specialNotes || null,
        },
        include: { guest: true, room: true },
      });

      // Create initial payment if advance paid
      if (advancePaid > 0) {
        await tx.payment.create({
          data: {
            bookingId: newBooking.id,
            amount: advancePaid,
            method: paymentMethod,
            status: advancePaid >= totalAmount && totalAmount > 0 ? "COMPLETED" : "PENDING",
          },
        });
      }

      return newBooking;
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
