"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, Loader2, Users, FileText } from "lucide-react";
import { formatDate, formatCurrency, getBookingStatusColor, calculateNights } from "@/lib/utils";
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
    state: string;
    country: string;
    zipCode: string;
  };
  room: {
    number: string;
    type: string;
    price: number;
  };
  payments: {
    amount: number;
    method: string;
    status: string;
    paymentDate: string;
  }[];
}

export default function GuestsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [roomTypeFilter, setRoomTypeFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search) params.set("search", search);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    if (roomTypeFilter !== "ALL") params.set("roomType", roomTypeFilter);

    const res = await fetch(`/api/bookings?${params}`);
    const data = await res.json();
    setBookings(data);
    setLoading(false);
  }, [search, statusFilter, fromDate, toDate, roomTypeFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const paidTotal = (booking: Booking) =>
    booking.payments.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="max-w-7xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Guest History</h1>
        <p className="text-slate-500 text-sm mt-0.5">{bookings.length} records</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search name, phone, ID, booking..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={roomTypeFilter} onValueChange={setRoomTypeFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Room Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            <SelectItem value="DOUBLE_STANDARD">Double Standard</SelectItem>
            <SelectItem value="STANDARD_KING">Standard King</SelectItem>
            <SelectItem value="STANDARD_KING_SUIT">Standard King Suit</SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="date"
          className="w-36"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          placeholder="From date"
        />
        <Input
          type="date"
          className="w-36"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          placeholder="To date"
        />
        {(fromDate || toDate || search || statusFilter !== "ALL" || roomTypeFilter !== "ALL") && (
          <Button
            variant="outline"
            onClick={() => {
              setSearch(""); setStatusFilter("ALL"); setRoomTypeFilter("ALL");
              setFromDate(""); setToDate("");
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="font-semibold">Booking ID</TableHead>
              <TableHead className="font-semibold">Guest</TableHead>
              <TableHead className="font-semibold">Room</TableHead>
              <TableHead className="font-semibold">Check-In</TableHead>
              <TableHead className="font-semibold">Check-Out</TableHead>
              <TableHead className="font-semibold">Amount</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                  Loading records...
                </TableCell>
              </TableRow>
            )}
            {!loading && bookings.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                  <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  No records found
                </TableCell>
              </TableRow>
            )}
            {bookings.map((b) => (
              <TableRow key={b.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedBooking(b)}>
                <TableCell className="font-mono text-xs text-blue-600 font-medium">{b.bookingId}</TableCell>
                <TableCell>
                  <p className="font-medium text-slate-800">{b.guest.fullName}</p>
                  <p className="text-xs text-slate-500">{b.guest.phone}</p>
                </TableCell>
                <TableCell>
                  <p className="font-medium">#{b.room.number}</p>
                  <p className="text-xs text-slate-500">{b.room.type}</p>
                </TableCell>
                <TableCell className="text-sm">{formatDate(b.checkInDate)}</TableCell>
                <TableCell className="text-sm">{formatDate(b.actualCheckOut || b.expectedCheckOut)}</TableCell>
                <TableCell>
                  <p className="font-medium">{formatCurrency(b.totalAmount)}</p>
                  {b.totalAmount > paidTotal(b) && (
                    <p className="text-xs text-red-500">Due: {formatCurrency(b.totalAmount - paidTotal(b))}</p>
                  )}
                </TableCell>
                <TableCell>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getBookingStatusColor(b.status)}`}>
                    {b.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-slate-500 hover:text-blue-600"
                    onClick={(e) => { e.stopPropagation(); setSelectedBooking(b); }}
                  >
                    <FileText className="h-4 w-4" />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Booking Detail Dialog */}
      <Dialog open={!!selectedBooking} onOpenChange={(v) => !v && setSelectedBooking(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4 mt-2">
              <div className="bg-blue-50 rounded-lg p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-600 uppercase font-medium">Booking ID</p>
                  <p className="font-bold text-blue-800">{selectedBooking.bookingId}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${getBookingStatusColor(selectedBooking.status)}`}>
                  {selectedBooking.status}
                </span>
              </div>

              <div>
                <p className="text-xs text-slate-400 uppercase font-medium mb-2">Guest Information</p>
                <div className="space-y-1 text-sm">
                  <p><span className="text-slate-500">Name:</span> <span className="font-medium">{selectedBooking.guest.fullName}</span></p>
                  <p><span className="text-slate-500">Phone:</span> {selectedBooking.guest.phone}</p>
                  <p><span className="text-slate-500">Nationality:</span> {selectedBooking.guest.nationality}</p>
                  <p><span className="text-slate-500">ID:</span> {selectedBooking.guest.idType} - {selectedBooking.guest.idNumber}</p>
                  <p><span className="text-slate-500">Address:</span> {selectedBooking.guest.address}, {selectedBooking.guest.city}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 uppercase font-medium mb-2">Stay Details</p>
                <div className="space-y-1 text-sm">
                  <p><span className="text-slate-500">Room:</span> #{selectedBooking.room.number} ({selectedBooking.room.type})</p>
                  <p><span className="text-slate-500">Check-In:</span> {formatDate(selectedBooking.checkInDate)}</p>
                  <p><span className="text-slate-500">Check-Out:</span> {formatDate(selectedBooking.actualCheckOut || selectedBooking.expectedCheckOut)}</p>
                  <p><span className="text-slate-500">Duration:</span> {calculateNights(selectedBooking.checkInDate, selectedBooking.actualCheckOut || selectedBooking.expectedCheckOut)} night(s)</p>
                  <p><span className="text-slate-500">Guests:</span> {selectedBooking.adults} adults, {selectedBooking.children} children</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 uppercase font-medium mb-2">Payment</p>
                <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Total Amount</span>
                    <span className="font-medium">{formatCurrency(selectedBooking.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Total Paid</span>
                    <span className="font-medium text-green-600">{formatCurrency(paidTotal(selectedBooking))}</span>
                  </div>
                  {selectedBooking.totalAmount > paidTotal(selectedBooking) && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Balance</span>
                      <span className="font-medium text-red-600">{formatCurrency(selectedBooking.totalAmount - paidTotal(selectedBooking))}</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedBooking.status === "COMPLETED" && (
                <Button className="w-full gap-2" onClick={() => printGuestFolio({
                  bookingId: selectedBooking.bookingId,
                  guest: selectedBooking.guest,
                  room: selectedBooking.room,
                  checkInDate: selectedBooking.checkInDate,
                  actualCheckOut: selectedBooking.actualCheckOut,
                  expectedCheckOut: selectedBooking.expectedCheckOut,
                  adults: selectedBooking.adults,
                  children: selectedBooking.children,
                  totalAmount: selectedBooking.totalAmount,
                  advancePaid: selectedBooking.advancePaid,
                  payments: selectedBooking.payments,
                })}>
                  <FileText className="h-4 w-4" />
                  Download Invoice PDF
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
