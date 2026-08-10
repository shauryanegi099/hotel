"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { BookingFormData } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, CheckCircle, Printer } from "lucide-react";
import { calculateNights, formatCurrency, generateBookingId } from "@/lib/utils";
import { printRegistrationForm } from "@/lib/printUtils";

interface Room {
  id: string;
  number: string;
  type: string;
  price: number;
  capacity: number;
}

export default function CheckInPage() {
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ bookingId: string; guestName: string; room: string } | null>(null);
  const [lastBooking, setLastBooking] = useState<BookingFormData | null>(null);
  const [nights, setNights] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<BookingFormData>({
    defaultValues: {
      adults: 1,
      children: 0,
      advancePaid: 0,
      paymentStatus: "PENDING",
      country: "India",
      nationality: "Indian",
    },
  });

  const checkIn = watch("checkInDate");
  const checkOut = watch("expectedCheckOut");
  const roomId = watch("roomId");
  const totalAmount = watch("totalAmount");
  const advancePaid = watch("advancePaid");

  useEffect(() => {
    fetch("/api/rooms?available=true")
      .then((r) => r.json())
      .then((rooms) => {
        setAvailableRooms(rooms);
        if (rooms.length > 0) {
          setValue("roomId", rooms[0].id);
        }
      });
  }, [setValue]);

  useEffect(() => {
    if (checkIn && checkOut) {
      const n = calculateNights(checkIn, checkOut);
      setNights(n);
      if (selectedRoom) {
        setValue("totalAmount", selectedRoom.price * n);
      }
    }
  }, [checkIn, checkOut, selectedRoom, setValue]);

  useEffect(() => {
    if (roomId) {
      const room = availableRooms.find((r) => r.id === roomId);
      setSelectedRoom(room || null);
      if (room && nights) {
        setValue("totalAmount", room.price * nights);
      }
    }
  }, [roomId, availableRooms, nights, setValue]);

  async function onSubmit(data: BookingFormData) {
    if (!data.roomId) {
      // Allow it to pass to the backend or handle silently
    }
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const booking = await res.json();
        setSuccess({
          bookingId: booking.bookingId,
          guestName: booking.guest?.fullName || "Walk-in Guest",
          room: booking.room.number,
        });
        setLastBooking({ ...data });
        reset();
        setSelectedRoom(null);
        // Refresh available rooms
        fetch("/api/rooms?available=true")
          .then((r) => r.json())
          .then(setAvailableRooms);
      } else {
        const body = await res.json();
        console.error(body.error || "Check-in failed");
      }
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto mt-10">
        <Card className="border-0 shadow-lg text-center">
          <CardContent className="pt-10 pb-8 px-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Check-In Successful!</h2>
            <p className="text-slate-500 mb-6">Guest has been checked in successfully.</p>
            <div className="bg-slate-50 rounded-xl p-4 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Booking ID</span>
                <span className="font-bold text-blue-600">{success.bookingId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Guest Name</span>
                <span className="font-medium text-slate-800">{success.guestName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Room</span>
                <span className="font-medium text-slate-800">#{success.room}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  if (lastBooking) printRegistrationForm(success, lastBooking, selectedRoom);
                }}
              >
                <Printer className="h-4 w-4" />
                Print Form
              </Button>
              <Button
                className="flex-1"
                onClick={() => setSuccess(null)}
              >
                New Check-In
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Guest Check-In</h1>
        <p className="text-slate-500 text-sm mt-0.5">Fill in the guest details to complete check-in. All fields are optional except room selection.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Personal Info */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-700">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2 md:col-span-1">
                <Label>Full Name</Label>
                <Input placeholder="John Doe" {...register("fullName")} />
              </div>
              <div className="space-y-1.5">
                <Label>Father&apos;s Name</Label>
                <Input placeholder="Optional" {...register("fatherName")} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Select onValueChange={(v) => setValue("gender", v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Date of Birth</Label>
                <Input type="date" {...register("dateOfBirth")} />
              </div>
              <div className="space-y-1.5">
                <Label>Nationality</Label>
                <Input placeholder="Indian" {...register("nationality")} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input placeholder="9876543210" {...register("phone")} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" placeholder="optional" {...register("email")} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-700">Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full Address</Label>
              <Input placeholder="Street address" {...register("address")} />
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-1.5 col-span-1">
                <Label>City</Label>
                <Input placeholder="Mumbai" {...register("city")} />
              </div>
              <div className="space-y-1.5">
                <Label>State</Label>
                <Input placeholder="Maharashtra" {...register("state")} />
              </div>
              <div className="space-y-1.5">
                <Label>Country</Label>
                <Input placeholder="India" {...register("country")} />
              </div>
              <div className="space-y-1.5">
                <Label>ZIP Code</Label>
                <Input placeholder="400001" {...register("zipCode")} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Identity */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-700">Identity Proof</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>ID Type</Label>
              <Select onValueChange={(v) => setValue("idType", v)}>
                <SelectTrigger><SelectValue placeholder="Select ID type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aadhaar">Aadhaar Card</SelectItem>
                  <SelectItem value="Passport">Passport</SelectItem>
                  <SelectItem value="Driving License">Driving License</SelectItem>
                  <SelectItem value="Voter ID">Voter ID</SelectItem>
                  <SelectItem value="PAN Card">PAN Card</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>ID Number</Label>
              <Input placeholder="ID number" {...register("idNumber")} />
            </div>
          </CardContent>
        </Card>

        {/* Stay Details */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-700">Stay Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Check-In Date</Label>
                <Input
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  {...register("checkInDate")}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Expected Check-Out</Label>
                <Input type="date" {...register("expectedCheckOut")} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5 col-span-1 md:col-span-1">
                <Label>Assign Room *</Label>
                <Select onValueChange={(v) => setValue("roomId", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select available room" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        Room {room.number} - {room.type} ({formatCurrency(room.price)}/night)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Adults</Label>
                <Input type="number" {...register("adults")} />
              </div>
              <div className="space-y-1.5">
                <Label>Children</Label>
                <Input type="number" {...register("children")} />
              </div>
            </div>
            {nights > 0 && selectedRoom && (
              <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
                {nights} night(s) × {formatCurrency(selectedRoom.price)} = <strong>{formatCurrency(selectedRoom.price * nights)}</strong>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Special Notes</Label>
              <Textarea placeholder="Any special requests or notes..." rows={2} {...register("specialNotes")} />
            </div>
          </CardContent>
        </Card>

        {/* Payment */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-700">Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Total Amount ($)</Label>
                <Input type="number" {...register("totalAmount")} />
              </div>
              <div className="space-y-1.5">
                <Label>Advance Paid ($)</Label>
                <Input type="number" {...register("advancePaid")} />
              </div>
              <div className="space-y-1.5">
                <Label>Remaining</Label>
                <Input
                  readOnly
                  value={Math.max(0, (totalAmount || 0) - (advancePaid || 0))}
                  className="bg-slate-50 font-medium"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Payment Method</Label>
                <Select onValueChange={(v) => setValue("paymentMethod", v)}>
                  <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="CARD">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Payment Status</Label>
                <Select defaultValue="PENDING" onValueChange={(v) => setValue("paymentStatus", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pb-4">
          <Button type="submit" size="lg" className="px-10 gap-2" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Complete Check-In
          </Button>
        </div>
      </form>
    </div>
  );
}
