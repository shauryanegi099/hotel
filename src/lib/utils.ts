import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, differenceInDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), "dd MMM yyyy");
}

export function formatDateTime(date: Date | string): string {
  return format(new Date(date), "dd MMM yyyy, hh:mm a");
}

export function calculateNights(checkIn: Date | string, checkOut: Date | string): number {
  const nights = differenceInDays(new Date(checkOut), new Date(checkIn));
  return nights > 0 ? nights : 1;
}

export function generateBookingId(): string {
  const date = format(new Date(), "yyyyMMdd");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BKG-${date}-${random}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function getRoomTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    DOUBLE_STANDARD: "Double Standard",
    STANDARD_KING: "Standard King",
    STANDARD_KING_SUIT: "Standard King Suit",
  };
  return labels[type] || type;
}

export function getRoomStatusColor(status: string): string {
  const colors: Record<string, string> = {
    AVAILABLE: "bg-green-100 text-green-800",
    OCCUPIED: "bg-red-100 text-red-800",
    RESERVED: "bg-yellow-100 text-yellow-800",
    MAINTENANCE: "bg-gray-100 text-gray-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}

export function getBookingStatusColor(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}
