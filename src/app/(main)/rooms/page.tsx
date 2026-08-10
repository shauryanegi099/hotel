"use client";

import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { roomSchema, RoomFormData } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search, Loader2, BedDouble, User } from "lucide-react";
import { formatCurrency, getRoomStatusColor, getRoomTypeLabel } from "@/lib/utils";

interface Room {
  id: string;
  number: string;
  floor: number;
  type: string;
  price: number;
  capacity: number;
  status: string;
  bookings?: {
    guest: {
      fullName: string;
      phone: string;
      email: string | null;
    }
  }[];
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewGuestRoom, setViewGuestRoom] = useState<Room | null>(null);
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<RoomFormData>({ resolver: zodResolver(roomSchema) });

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search) params.set("search", search);
    const res = await fetch(`/api/rooms?${params}`);
    const data = await res.json();
    setRooms(data);
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  function openAdd() {
    setEditRoom(null);
    reset({ status: "AVAILABLE" });
    setDialogOpen(true);
  }

  function openEdit(room: Room) {
    setEditRoom(room);
    reset({
      number: room.number,
      floor: room.floor,
      type: room.type as RoomFormData["type"],
      price: room.price,
      capacity: room.capacity,
      status: room.status as RoomFormData["status"],
    });
    setDialogOpen(true);
  }

  async function onSubmit(data: RoomFormData) {
    setSaving(true);
    try {
      const url = editRoom ? `/api/rooms/${editRoom.id}` : "/api/rooms";
      const method = editRoom ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setDialogOpen(false);
        fetchRooms();
      } else {
        const body = await res.json();
        alert(body.error || "Failed to save room");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this room?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/rooms/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchRooms();
      } else {
        const body = await res.json();
        alert(body.error || "Failed to delete room");
      }
    } finally {
      setDeleting(null);
    }
  }

  const statusColors: Record<string, string> = {
    AVAILABLE: "bg-green-100 text-green-700 border-green-200",
    OCCUPIED: "bg-red-100 text-red-700 border-red-200",
    RESERVED: "bg-yellow-100 text-yellow-700 border-yellow-200",
    MAINTENANCE: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div className="max-w-7xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Rooms</h1>
          <p className="text-slate-500 text-sm mt-0.5">{rooms.length} rooms total</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Room
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search room number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
            <SelectItem value="OCCUPIED">Occupied</SelectItem>
            <SelectItem value="RESERVED">Reserved</SelectItem>
            <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="font-semibold">Room</TableHead>
              <TableHead className="font-semibold">Floor</TableHead>
              <TableHead className="font-semibold">Type</TableHead>
              <TableHead className="font-semibold">Price/Night</TableHead>
              <TableHead className="font-semibold">Capacity</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-400">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                  Loading rooms...
                </TableCell>
              </TableRow>
            )}
            {!loading && rooms.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-400">
                  <BedDouble className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  No rooms found
                </TableCell>
              </TableRow>
            )}
            {rooms.map((room) => (
              <TableRow key={room.id} className="hover:bg-slate-50">
                <TableCell className="font-bold text-slate-800 text-base">
                  #{room.number}
                </TableCell>
                <TableCell className="text-slate-600">Floor {room.floor}</TableCell>
                <TableCell>
                  <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">
                    {getRoomTypeLabel(room.type)}
                  </span>
                </TableCell>
                <TableCell className="text-slate-700 font-medium">
                  {formatCurrency(room.price)}
                </TableCell>
                <TableCell className="text-slate-600">{room.capacity} guests</TableCell>
                <TableCell>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusColors[room.status]}`}>
                    {room.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {room.status === "OCCUPIED" && room.bookings && room.bookings.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewGuestRoom(room)}
                        className="text-slate-500 hover:text-green-600"
                        title="View Current Guest"
                      >
                        <User className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(room)}
                      className="text-slate-500 hover:text-blue-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(room.id)}
                      disabled={deleting === room.id}
                      className="text-slate-500 hover:text-red-600"
                    >
                      {deleting === room.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* View Guest Dialog */}
      <Dialog open={!!viewGuestRoom} onOpenChange={(open) => !open && setViewGuestRoom(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Current Guest in Room {viewGuestRoom?.number}</DialogTitle>
          </DialogHeader>
          {viewGuestRoom?.bookings?.[0]?.guest && (
            <div className="space-y-4 py-4">
              <div>
                <p className="text-sm text-slate-500 font-medium">Guest Name</p>
                <p className="text-base text-slate-900">{viewGuestRoom.bookings[0].guest.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Phone Number</p>
                <p className="text-base text-slate-900">{viewGuestRoom.bookings[0].guest.phone}</p>
              </div>
              {viewGuestRoom.bookings[0].guest.email && (
                <div>
                  <p className="text-sm text-slate-500 font-medium">Email</p>
                  <p className="text-base text-slate-900">{viewGuestRoom.bookings[0].guest.email}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewGuestRoom(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editRoom ? "Edit Room" : "Add New Room"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Room Number *</Label>
                <Input placeholder="e.g. 101" {...register("number")} />
                {errors.number && <p className="text-xs text-red-500">{errors.number.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Floor *</Label>
                <Input type="number" placeholder="1" {...register("floor")} />
                {errors.floor && <p className="text-xs text-red-500">{errors.floor.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Room Type *</Label>
              <Select onValueChange={(v) => setValue("type", v as RoomFormData["type"])}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DOUBLE_STANDARD">Double Standard</SelectItem>
                  <SelectItem value="STANDARD_KING">Standard King</SelectItem>
                  <SelectItem value="STANDARD_KING_SUIT">Standard King Suit</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Price per Night ($) *</Label>
                <Input type="number" placeholder="2500" {...register("price")} />
                {errors.price && <p className="text-xs text-red-500">{errors.price.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Capacity *</Label>
                <Input type="number" placeholder="2" {...register("capacity")} />
                {errors.capacity && <p className="text-xs text-red-500">{errors.capacity.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                defaultValue={editRoom?.status || "AVAILABLE"}
                onValueChange={(v) => setValue("status", v as RoomFormData["status"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="OCCUPIED">Occupied</SelectItem>
                  <SelectItem value="RESERVED">Reserved</SelectItem>
                  <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {editRoom ? "Save Changes" : "Add Room"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
