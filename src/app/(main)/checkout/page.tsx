"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Loader2, CheckCircle, Printer, FileText } from "lucide-react";
import { formatDate, formatCurrency, calculateNights } from "@/lib/utils";
import { printGuestFolio } from "@/lib/printUtils";

interface Booking {
  id: string;
  bookingId: string;
  status: string;
  checkInDate: string;
  expectedCheckOut: string;
  actualCheckOut: string | null;
  adults: number;
  children: number;
  totalAmount: number;
  advancePaid: number;
  specialNotes?: string;
  guest: {
    fullName: string;
    phone: string;
    email?: string | null;
    nationality: string;
    idType: string;
    idNumber: string;
    address: string;
    city: string;
    country: string;
  };
  room: {
    id: string;
    number: string;
    type: string;
    price: number;
  };
  payments: {
    id: string;
    amount: number;
    method: string;
    status: string;
    paymentDate: string;
  }[];
}

export default function CheckOutPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "UPI">("CASH");

  const paidSoFar = booking?.payments.reduce((s, p) => s + p.amount, 0) || 0;
  const remaining = booking ? Math.max(0, booking.totalAmount - paidSoFar) : 0;
  const nights = booking ? calculateNights(booking.checkInDate, booking.expectedCheckOut) : 0;

  async function searchBooking() {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setBooking(null);
    try {
      const res = await fetch(`/api/bookings?search=${encodeURIComponent(searchQuery)}&status=ACTIVE`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setBooking(data[0]);
      } else {
        alert("No active booking found. Check the search term.");
      }
    } finally {
      setSearching(false);
    }
  }

  async function handleCheckout() {
    if (!booking) return;
    if (!confirm(`Confirm checkout for ${booking.guest.fullName}? This will free Room #${booking.room.number}.`)) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "checkout",
          finalAmount: remaining,
          paymentMethod,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setBooking(updated);
        setDone(true);
      } else {
        const body = await res.json();
        alert(body.error || "Checkout failed");
      }
    } finally {
      setLoading(false);
    }
  }

  function handlePrintInvoice() {
    if (!booking) return;
    printGuestFolio({
      bookingId: booking.bookingId,
      guest: booking.guest,
      room: booking.room,
      checkInDate: booking.checkInDate,
      actualCheckOut: booking.actualCheckOut,
      expectedCheckOut: booking.expectedCheckOut,
      adults: booking.adults,
      children: booking.children,
      totalAmount: booking.totalAmount,
      advancePaid: booking.advancePaid,
      payments: booking.payments,
    });
  }

  if (done && booking) {
    return (
      <div className="max-w-lg mx-auto mt-10">
        <Card className="border-0 shadow-lg text-center">
          <CardContent className="pt-10 pb-8 px-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Checkout Complete!</h2>
            <p className="text-slate-500 mb-6">Guest has been checked out. Room #{booking.room.number} is now available.</p>
            <div className="bg-slate-50 rounded-xl p-4 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Guest</span>
                <span className="font-medium">{booking.guest.fullName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Booking ID</span>
                <span className="font-bold text-blue-600">{booking.bookingId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Paid</span>
                <span className="font-bold text-green-600">{formatCurrency(booking.payments.reduce((s, p) => s + p.amount, 0))}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 gap-2" onClick={handlePrintInvoice}>
                <FileText className="h-4 w-4" />
                Download Invoice
              </Button>
              <Button
                className="flex-1"
                onClick={() => { setDone(false); setBooking(null); setSearchQuery(""); }}
              >
                New Checkout
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Guest Check-Out</h1>
        <p className="text-slate-500 text-sm mt-0.5">Search for an active booking to check out</p>
      </div>

      {/* Search */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-slate-700">Search Booking</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="Booking ID, guest name, phone, or room number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchBooking()}
              className="flex-1"
            />
            <Button onClick={searchBooking} disabled={searching} className="gap-2">
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Booking details */}
      {booking && (
        <>
          {/* Guest Info */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-slate-700">
                Booking: <span className="text-blue-600">{booking.bookingId}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Guest</p>
                    <p className="font-semibold text-slate-800 text-lg">{booking.guest.fullName}</p>
                    <p className="text-sm text-slate-500">{booking.guest.phone}</p>
                    <p className="text-sm text-slate-500">{booking.guest.nationality}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Identity</p>
                    <p className="text-sm text-slate-700">{booking.guest.idType}: {booking.guest.idNumber}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Room</p>
                    <p className="font-semibold text-slate-800 text-lg">#{booking.room.number}</p>
                    <p className="text-sm text-slate-500">{booking.room.type} · {formatCurrency(booking.room.price)}/night</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Stay</p>
                    <p className="text-sm text-slate-700">
                      {formatDate(booking.checkInDate)} → {formatDate(booking.expectedCheckOut)}
                    </p>
                    <p className="text-sm text-slate-500">{nights} night(s) · {booking.adults} adults, {booking.children} children</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Summary */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-slate-700">Payment Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Room Charges ({nights} nights)</span>
                  <span className="font-medium">{formatCurrency(booking.room.price * nights)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Total Amount</span>
                  <span className="font-medium">{formatCurrency(booking.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>Already Paid</span>
                  <span className="font-medium">- {formatCurrency(paidSoFar)}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base">
                  <span>Balance Due</span>
                  <span className={remaining > 0 ? "text-red-600" : "text-green-600"}>
                    {formatCurrency(remaining)}
                  </span>
                </div>
              </div>

              {remaining > 0 && (
                <div className="space-y-1.5">
                  <Label>Collect remaining via</Label>
                  <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as "CASH" | "CARD" | "UPI")}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CARD">Card</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="gap-2" onClick={handlePrintInvoice}>
                  <FileText className="h-4 w-4" />
                  Preview Invoice
                </Button>
                <Button
                  className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                  onClick={handleCheckout}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                  Complete Checkout
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
