import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const roomSchema = z.object({
  number: z.string().min(1, "Room number is required"),
  floor: z.coerce.number().int().min(0, "Floor must be 0 or greater"),
  type: z.enum(["DOUBLE_STANDARD", "STANDARD_KING", "STANDARD_KING_SUIT"], {
    required_error: "Room type is required",
  }),
  price: z.coerce.number().positive("Price must be a positive number"),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1"),
  status: z.enum(["AVAILABLE", "OCCUPIED", "RESERVED", "MAINTENANCE"]).default("AVAILABLE"),
});

export const guestSchema = z.object({
  fullName: z.string().optional(),
  fatherName: z.string().optional(),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  nationality: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  zipCode: z.string().optional(),
  idType: z.string().optional(),
  idNumber: z.string().optional(),
});

// Everything optional except roomId — no restrictions for check-in
export const bookingSchema = z.object({
  guestId: z.string().optional(),
  // Guest fields — all optional
  fullName: z.string().optional(),
  fatherName: z.string().optional(),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  nationality: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  zipCode: z.string().optional(),
  idType: z.string().optional(),
  idNumber: z.string().optional(),
  // Stay details
  roomId: z.string().min(1, "Room is required"),
  checkInDate: z.string().optional(),
  expectedCheckOut: z.string().optional(),
  adults: z.coerce.number().int().min(0).optional(),
  children: z.coerce.number().int().min(0).optional(),
  specialNotes: z.string().optional(),
  // Payment — all optional
  totalAmount: z.coerce.number().min(0).optional(),
  advancePaid: z.coerce.number().min(0).optional(),
  paymentMethod: z.string().optional(),
  paymentStatus: z.string().optional(),
});

export const checkoutSchema = z.object({
  bookingId: z.string(),
  finalAmount: z.coerce.number().min(0),
  paymentMethod: z.enum(["CASH", "CARD", "UPI"]),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RoomFormData = z.infer<typeof roomSchema>;
export type GuestFormData = z.infer<typeof guestSchema>;
export type BookingFormData = z.infer<typeof bookingSchema>;
export type CheckoutFormData = z.infer<typeof checkoutSchema>;
