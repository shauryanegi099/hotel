import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";
import { format } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Create admin user
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: hashSync("admin123", 10),
    },
  });
  console.log("✅ Admin user created (username: admin, password: admin123)");

  // Create rooms
  const roomsData = [
    { number: "101", floor: 1, type: "SINGLE", price: 1500, capacity: 1, status: "AVAILABLE" },
    { number: "102", floor: 1, type: "SINGLE", price: 1500, capacity: 1, status: "AVAILABLE" },
    { number: "103", floor: 1, type: "DOUBLE", price: 2500, capacity: 2, status: "AVAILABLE" },
    { number: "104", floor: 1, type: "DOUBLE", price: 2500, capacity: 2, status: "MAINTENANCE" },
    { number: "201", floor: 2, type: "DELUXE", price: 3500, capacity: 2, status: "AVAILABLE" },
    { number: "202", floor: 2, type: "DELUXE", price: 3500, capacity: 2, status: "AVAILABLE" },
    { number: "203", floor: 2, type: "DELUXE", price: 3500, capacity: 3, status: "AVAILABLE" },
    { number: "301", floor: 3, type: "SUITE", price: 6000, capacity: 4, status: "AVAILABLE" },
    { number: "302", floor: 3, type: "SUITE", price: 6000, capacity: 4, status: "AVAILABLE" },
    { number: "303", floor: 3, type: "SUITE", price: 8000, capacity: 6, status: "AVAILABLE" },
  ];

  for (const room of roomsData) {
    await prisma.room.upsert({
      where: { number: room.number },
      update: {},
      create: room,
    });
  }
  console.log("✅ 10 rooms created");

  // Create sample guests and bookings
  const room101 = await prisma.room.findUnique({ where: { number: "101" } });
  const room201 = await prisma.room.findUnique({ where: { number: "201" } });

  if (room101 && room201) {
    // Guest 1 - active booking
    const guest1 = await prisma.guest.upsert({
      where: { phone: "9876543210" },
      update: {},
      create: {
        fullName: "Rajesh Kumar",
        fatherName: "Suresh Kumar",
        gender: "MALE",
        dateOfBirth: new Date("1985-06-15"),
        nationality: "Indian",
        phone: "9876543210",
        email: "rajesh.kumar@email.com",
        address: "123, MG Road",
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        zipCode: "560001",
        idType: "Aadhaar",
        idNumber: "1234-5678-9012",
      },
    });

    const existingBooking1 = await prisma.booking.findFirst({
      where: { bookingId: "BKG-SEED-0001" },
    });

    if (!existingBooking1) {
      await prisma.room.update({ where: { id: room101.id }, data: { status: "OCCUPIED" } });
      const booking1 = await prisma.booking.create({
        data: {
          bookingId: "BKG-SEED-0001",
          guestId: guest1.id,
          roomId: room101.id,
          checkInDate: new Date(),
          expectedCheckOut: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          adults: 1,
          children: 0,
          totalAmount: 4500,
          advancePaid: 2000,
          status: "ACTIVE",
          specialNotes: "Early check-in requested",
        },
      });
      await prisma.payment.create({
        data: {
          bookingId: booking1.id,
          amount: 2000,
          method: "CASH",
          status: "PENDING",
        },
      });
    }

    // Guest 2 - completed booking (history)
    const guest2 = await prisma.guest.upsert({
      where: { phone: "8765432109" },
      update: {},
      create: {
        fullName: "Priya Sharma",
        fatherName: "Mohan Sharma",
        gender: "FEMALE",
        dateOfBirth: new Date("1992-03-22"),
        nationality: "Indian",
        phone: "8765432109",
        email: "priya.sharma@email.com",
        address: "45, Park Street",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        zipCode: "400001",
        idType: "Passport",
        idNumber: "J1234567",
      },
    });

    const existingBooking2 = await prisma.booking.findFirst({
      where: { bookingId: "BKG-SEED-0002" },
    });

    if (!existingBooking2) {
      const checkIn = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
      const checkOut = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
      const booking2 = await prisma.booking.create({
        data: {
          bookingId: "BKG-SEED-0002",
          guestId: guest2.id,
          roomId: room201.id,
          checkInDate: checkIn,
          expectedCheckOut: checkOut,
          actualCheckOut: checkOut,
          adults: 2,
          children: 1,
          totalAmount: 10500,
          advancePaid: 10500,
          status: "COMPLETED",
        },
      });
      await prisma.payment.create({
        data: {
          bookingId: booking2.id,
          amount: 10500,
          method: "CARD",
          status: "COMPLETED",
          paymentDate: checkOut,
        },
      });
    }
  }

  console.log("✅ Sample guests and bookings created");
  console.log("🎉 Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
